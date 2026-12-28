import { SiDiscord, SiGithub } from "@icons-pack/react-simple-icons";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Newspaper, Search } from "lucide-react";
import { usePostHog } from "posthog-js/react";
import type { ReactNode } from "react";
import { ComingSoonCard, ProjectCard } from "@/components/project-card";
import { getProjectStats, type Metric } from "@/lib/project-stats";
import { getProject, projects } from "@/lib/projects";

const orders: Record<Metric, string> = {
	downloads: "Downloads",
	stars: "Stars",
	likes: "Likes",
	followers: "Followers",
	forks: "Forks",
	views: "Views",
};
const metrics = Object.keys(orders) as Metric[];

export const Route = createFileRoute("/(home)/")({
	component: RouteComponent,
	validateSearch: (search: Record<string, unknown>): { sort?: Metric } => {
		const sort = metrics.find((metric) => metric === search.sort);
		return sort ? { sort } : {};
	},
	loader: () => getProjectStats(),
	staleTime: 60_000,
	head: () => ({
		meta: [
			{ title: "TheNextLvl Docs" },
			{
				name: "description",
				content:
					"Guides, commands and API references for the Minecraft plugins of TheNextLvl.",
			},
		],
	}),
});

function RouteComponent() {
	const { sort } = Route.useSearch();
	const stats = Route.useLoaderData();
	const posthog = usePostHog();

	// The loader returns the most clicked project first, which also breaks ties
	const sorted = sort
		? stats.toSorted((a, b) => (b[sort] ?? -1) - (a[sort] ?? -1))
		: stats;
	const released = sorted.filter(({ slug }) => !getProject(slug)?.comingSoon);
	const upcoming = projects.filter((project) => project.comingSoon);

	return (
		<main className="mx-auto w-full max-w-(--fd-layout-width) px-4 pb-20">
			<Hero />

			<section aria-labelledby="plugins">
				<div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
					<h2 id="plugins" className="font-bold text-3xl">
						Pick a plugin
					</h2>
					<nav
						aria-label="Order plugins by"
						className="flex flex-wrap gap-1.5 text-sm"
					>
						{[undefined, ...metrics].map((metric) => (
							<Link
								key={metric ?? "clicks"}
								to="/"
								search={metric ? { sort: metric } : {}}
								replace
								resetScroll={false}
								activeOptions={{ exact: true }}
								onClick={() =>
									posthog?.capture("projects_ordered", {
										order: metric ?? "clicks",
									})
								}
								className="border-2 bg-fd-card px-3 py-1.5 font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground aria-[current=page]:border-fd-primary aria-[current=page]:bg-fd-primary aria-[current=page]:text-fd-primary-foreground"
							>
								{metric ? orders[metric] : "Most clicked"}
							</Link>
						))}
					</nav>
				</div>

				<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{released.map((entry) => {
						const project = getProject(entry.slug);
						return (
							project && (
								<ProjectCard
									key={entry.slug}
									project={project}
									stats={entry}
									metric={sort}
									onClick={() =>
										posthog?.capture("project_clicked", {
											project: entry.slug,
											order: sort ?? "clicks",
										})
									}
								/>
							)
						);
					})}
					{upcoming.map((project) => (
						<ComingSoonCard key={project.slug} project={project} />
					))}
				</div>
			</section>

			<Community />
		</main>
	);
}

function Hero() {
	const { setOpenSearch } = useSearchContext();

	return (
		<header className="flex items-center justify-between gap-12 py-14 md:py-20">
			<div className="max-w-2xl">
				<h1 className="text-balance font-extrabold text-4xl leading-tight tracking-tight md:text-6xl">
					Let’s get your server to the next level
				</h1>
				<p className="mt-5 text-balance text-fd-muted-foreground text-lg md:text-xl">
					Minecraft plugins made with love, built for scale and modern servers.
				</p>
				<div className="mt-8 flex flex-wrap gap-3">
					<button
						type="button"
						onClick={() => setOpenSearch(true)}
						className="flex cursor-pointer items-center gap-2.5 bg-fd-primary px-5 py-3 font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90"
					>
						<Search aria-hidden="true" className="size-5" />
						Search the docs
					</button>
					<a
						href="/discord"
						target="_blank"
						rel="noreferrer noopener"
						className="flex items-center gap-2.5 border-2 bg-fd-card px-5 py-3 font-semibold transition-colors hover:bg-fd-accent"
					>
						<SiDiscord aria-hidden="true" className="size-5" />
						Ask on Discord
					</a>
				</div>
			</div>
			<img
				src="/logo.webp"
				alt=""
				width={450}
				height={450}
				className="hidden size-72 lg:block"
			/>
		</header>
	);
}

function Community() {
	return (
		<section aria-labelledby="community" className="mt-20">
			<h2 id="community" className="mb-6 font-bold text-3xl">
				Stuck, or curious?
			</h2>
			<div className="grid border-2 bg-fd-card max-md:divide-y-2 md:grid-cols-3 md:divide-x-2">
				<CommunityLink
					href="/discord"
					external
					icon={<SiDiscord className="size-6" />}
					title="Join our Discord"
				>
					Ask a question and talk to us and other server owners.
				</CommunityLink>
				<CommunityLink
					href="https://github.com/TheNextLvl-net"
					external
					icon={<SiGithub className="size-6" />}
					title="Look at the code"
				>
					Report a bug, suggest a feature or contribute on GitHub.
				</CommunityLink>
				<CommunityLink
					href="/blog"
					icon={<Newspaper className="size-6" />}
					title="Read the blog"
				>
					Find out what is new and what we are working on.
				</CommunityLink>
			</div>
		</section>
	);
}

interface CommunityLinkProps {
	href: string;
	/** Opens the link in a new tab */
	external?: boolean;
	icon: ReactNode;
	title: string;
	children: ReactNode;
}

function CommunityLink({
	href,
	external,
	icon,
	title,
	children,
}: CommunityLinkProps) {
	return (
		<a
			href={href}
			{...(external && { target: "_blank", rel: "noreferrer noopener" })}
			className="p-6 transition-colors hover:bg-fd-accent"
		>
			<span aria-hidden="true" className="text-fd-primary">
				{icon}
			</span>
			<span className="mt-3 block font-bold text-lg">{title}</span>
			<span className="mt-1 block text-fd-muted-foreground">{children}</span>
		</a>
	);
}
