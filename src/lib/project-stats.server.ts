import { projects } from "@/lib/projects";

const MINUTE = 60_000;
const TIMEOUT = 4_000;

/**
 * Remembers what `load` returns. Once it is outdated, the old value is returned
 * while a new one loads, so that only the first visitor ever waits.
 */
function cached<T>(name: string, ttl: number, load: () => Promise<T>) {
	let value: T | undefined;
	let refreshAt = 0;
	let pending: Promise<void> | undefined;

	return async (): Promise<T | undefined> => {
		if (!pending && Date.now() >= refreshAt) {
			pending = load()
				.then((result) => {
					value = result;
					refreshAt = Date.now() + ttl;
				})
				.catch((error) => {
					console.error(`Could not load ${name}:`, error);
					refreshAt = Date.now() + MINUTE;
				})
				.finally(() => {
					pending = undefined;
				});
		}
		if (value === undefined) await pending;
		return value;
	};
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
	const response = await fetch(url, {
		...init,
		signal: AbortSignal.timeout(TIMEOUT),
	});
	if (!response.ok) throw new Error(`${url} responded ${response.status}`);
	return response.json() as Promise<T>;
}

interface ModrinthProject {
	id: string;
	downloads: number;
	followers: number;
	icon_url: string | null;
}

export const getModrinth = cached(
	"Modrinth projects",
	15 * MINUTE,
	async () => {
		const result = await fetchJson<ModrinthProject[]>(
			"https://api.modrinth.com/v3/organization/thenextlvl/projects",
		);
		return new Map(result.map((project) => [project.id, project]));
	},
);

interface HangarProject {
	name: string;
	stats: { views: number; downloads: number; stars: number; watchers: number };
}

const getHangar = cached("Hangar projects", 15 * MINUTE, async () => {
	const { result } = await fetchJson<{ result: HangarProject[] }>(
		"https://hangar.papermc.io/api/v1/projects?owner=TheNextLvl&limit=25",
	);
	return new Map(result.map((project) => [project.name, project.stats]));
});

interface GitHubRepository {
	name: string;
	stargazers_count: number;
	forks_count: number;
}

const getGitHub = cached("GitHub repositories", 15 * MINUTE, async () => {
	const url = "https://api.github.com/orgs/TheNextLvl-net/repos?per_page=100";
	const token = process.env.PAT_GITHUB;
	const load = (headers?: HeadersInit) =>
		fetchJson<GitHubRepository[]>(url, { headers });

	// The token only raises the rate limit, so an expired one is no reason to fail
	const result = token
		? await load({ Authorization: `Bearer ${token}` }).catch((error) => {
				console.warn("Retrying GitHub without PAT_GITHUB:", error);
				return load();
			})
		: await load();
	return new Map(result.map((repository) => [repository.name, repository]));
});

// A click is a view of a project right after the landing page in the same session
const CLICKS_QUERY = `
SELECT splitByChar('/', page)[3] AS project, count() AS clicks
FROM (
	SELECT
		context.page::String AS page,
		lagInFrame(context.page::String) OVER (
			PARTITION BY session_id ORDER BY timestamp
			ROWS BETWEEN 1 PRECEDING AND CURRENT ROW
		) AS previous
	FROM events
	WHERE event = '$pageview' AND session_id != '' AND timestamp > now() - INTERVAL 1 YEAR
)
WHERE previous = '/' AND page LIKE '/docs/%'
GROUP BY project`;

const getClicks = cached("clicks from FastStats", 60 * MINUTE, async () => {
	const key = process.env.FASTSTATS_API_KEY;
	if (!key) return new Map<string, number>();

	const { rows } = await fetchJson<{
		rows: { project: string; clicks: number | string }[];
	}>("https://api.faststats.dev/v0/projects/thenextlvl-docs/sql/query", {
		method: "POST",
		headers: { "x-api-key": key, "Content-Type": "application/json" },
		body: JSON.stringify({ sql: CLICKS_QUERY }),
	});
	return new Map(rows.map((row) => [row.project, Number(row.clicks)]));
});

/** Adds up the known numbers, or returns null if none is known. */
function sum(...values: (number | undefined)[]): number | null {
	const known = values.filter((value) => value !== undefined);
	return known.length > 0 ? known.reduce((a, b) => a + b, 0) : null;
}

/** Returns the numbers of every project, the most clicked project first. */
export async function loadProjectStats() {
	const [modrinth, hangar, github, clicks] = await Promise.all([
		getModrinth(),
		getHangar(),
		getGitHub(),
		getClicks(),
	]);

	return projects
		.toSorted((a, b) => (clicks?.get(b.slug) ?? 0) - (clicks?.get(a.slug) ?? 0))
		.map((project) => {
			const onModrinth = modrinth?.get(project.modrinth ?? "");
			const onHangar = hangar?.get(project.hangar ?? "");
			const onGitHub = github?.get(project.github);
			return {
				slug: project.slug,
				downloads: sum(onModrinth?.downloads, onHangar?.downloads),
				stars: sum(onGitHub?.stargazers_count),
				likes: sum(onHangar?.stars),
				followers: sum(onModrinth?.followers, onHangar?.watchers),
				forks: sum(onGitHub?.forks_count),
				views: sum(onHangar?.views),
			};
		});
}
