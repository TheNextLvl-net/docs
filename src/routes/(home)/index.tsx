import { createFileRoute, Link } from "@tanstack/react-router";
import {
	Download,
	Eye,
	GitFork,
	type LucideIcon,
	Star,
	ThumbsUp,
	Users,
} from "lucide-react";
import type { CSSProperties } from "react";
import { ProjectIcon } from "@/components/project-icon";
import {
	getProjectStats,
	type Metric,
	type ProjectStats,
} from "@/lib/project-stats";
import { getProject, type Project } from "@/lib/projects";

const metrics: [Metric, LucideIcon][] = [
	["downloads", Download],
	["views", Eye],
	["followers", Users],
	["stars", Star],
	["likes", ThumbsUp],
	["forks", GitFork],
];

const compact = new Intl.NumberFormat("en", {
	notation: "compact",
	maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("en");

export const Route = createFileRoute("/(home)/")({
	component: RouteComponent,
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

/**
 * Centered in the free height, so that it does not stick to the top of large
 * screens. All plugins are visible without scrolling on a desktop.
 */
function RouteComponent() {
	// The loader returns the most clicked project first
	const stats = Route.useLoaderData();

	return (
		<main
			data-wide
			className="flex min-h-[calc(100svh-3.5rem-1px-var(--fd-banner-height,0px))] w-full flex-col justify-center py-6"
		>
			<div className="mx-auto w-full max-w-(--fd-layout-width) px-4">
				<header className="mb-[clamp(1.5rem,5vh,3.5rem)]">
					<h1 className="font-extrabold text-4xl leading-none tracking-tight sm:text-5xl md:text-6xl">
						Next level plugins
					</h1>
					<p className="mt-3 font-medium sm:text-xl">
						Minecraft plugins made with love, built for scale and modern
						servers.
					</p>
				</header>
				<ul className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5 2xl:gap-5">
					{stats.map((entry) => {
						const project = getProject(entry.slug);
						return (
							project && (
								<li key={entry.slug}>
									<PluginCard project={project} stats={entry} />
								</li>
							)
						);
					})}
				</ul>
			</div>
		</main>
	);
}

interface PluginCardProps {
	project: Project;
	stats: ProjectStats;
}

/**
 * Pointing at a card swaps the description for the numbers, so that the page stays
 * easy to scan. Touch screens cannot point, they only show the description.
 */
function PluginCard({ project, stats }: PluginCardProps) {
	return (
		<Link
			to="/docs/$"
			params={{ _splat: project.slug }}
			style={{ "--project-color": project.color } as CSSProperties}
			className="group grid h-full grid-cols-[auto_minmax(0,1fr)] content-center items-center gap-x-3.5 border-2 bg-fd-card p-3 lg:content-start lg:gap-x-2 lg:gap-y-3 lg:py-4 xl:gap-x-2.5 xl:px-4 2xl:gap-x-3 2xl:p-5 text-fd-card-foreground transition-colors duration-150 hover:border-(--project-color) hover:bg-[color-mix(in_oklab,var(--project-color)_10%,var(--color-fd-card))]"
		>
			<span className="row-span-2 grid size-11 place-items-center lg:row-span-1 lg:size-7 xl:size-8 2xl:size-10 bg-(--project-color)/14 transition-colors group-hover:bg-(--project-color)/25 dark:bg-(--project-color)/18">
				<ProjectIcon
					project={project}
					className="size-6 lg:size-5 2xl:size-6"
				/>
			</span>
			<h2 className="truncate font-bold text-lg leading-snug lg:text-[0.9375rem] lg:max-xl:tracking-tight xl:text-base 2xl:text-lg">
				{project.title}
			</h2>
			<div className="grid lg:col-span-2">
				<p className="text-pretty lg:min-h-10 2xl:min-h-12 text-fd-muted-foreground text-sm 2xl:text-base transition-opacity [@media(hover:hover)]:[grid-area:1/1] [@media(hover:hover)]:group-focus-visible:opacity-0 [@media(hover:hover)]:group-hover:opacity-0">
					{project.description}
				</p>
				<ul className="hidden grid-cols-[auto_auto_auto] justify-between gap-x-2 font-medium text-sm tabular-nums lg:max-xl:text-xs lg:max-xl:leading-5 2xl:leading-6 transition-opacity [@media(hover:hover)]:grid [@media(hover:hover)]:[grid-area:1/1] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
					{metrics.map(([metric, Icon]) => {
						const value = stats[metric];
						const exact = value === null ? "unknown" : full.format(value);
						return (
							<li
								key={metric}
								title={`${exact} ${metric}`}
								className="flex items-center gap-1.5"
							>
								<Icon
									aria-hidden="true"
									className="size-3.5 shrink-0 text-fd-muted-foreground"
								/>
								<span aria-hidden="true">
									{value === null ? "–" : compact.format(value)}
								</span>
								<span className="sr-only">{`${exact} ${metric}`}</span>
							</li>
						);
					})}
				</ul>
			</div>
		</Link>
	);
}
