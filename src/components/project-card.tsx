import { Link } from "@tanstack/react-router";
import {
	Download,
	Eye,
	GitFork,
	Heart,
	type LucideIcon,
	Star,
	ThumbsUp,
	Users,
} from "lucide-react";
import type { CSSProperties } from "react";
import { ProjectIcon } from "@/components/project-icon";
import type { Metric, ProjectStats } from "@/lib/project-stats";
import type { Project } from "@/lib/projects";

const compact = new Intl.NumberFormat("en", {
	notation: "compact",
	maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("en");

const extraMetrics: Partial<Record<Metric, LucideIcon>> = {
	stars: Star,
	likes: ThumbsUp,
	followers: Users,
	forks: GitFork,
};

interface StatProps {
	icon: LucideIcon;
	label: string;
	value: number | null;
	/** Explains what the number is made of */
	hint?: string;
	highlighted?: boolean;
}

function Stat({ icon: Icon, label, value, hint, highlighted }: StatProps) {
	const exact = value === null ? "unknown" : full.format(value);
	return (
		<li
			title={hint ?? `${exact} ${label}`}
			className={`flex items-center gap-1.5 ${highlighted ? "font-semibold text-fd-foreground" : ""}`}
		>
			<Icon aria-hidden="true" className="size-4 shrink-0" />
			<span aria-hidden="true">
				{value === null ? "–" : compact.format(value)}
			</span>
			<span className="sr-only">{`${exact} ${label}`}</span>
		</li>
	);
}

interface ProjectCardProps {
	project: Project;
	stats: ProjectStats;
	/** The number the projects are ordered by */
	metric?: Metric;
	onClick?: () => void;
}

export function ProjectCard({
	project,
	stats,
	metric,
	onClick,
}: ProjectCardProps) {
	const { stars, likes, followers } = stats;
	const love =
		stars === null && likes === null && followers === null
			? null
			: (stars ?? 0) + (likes ?? 0) + (followers ?? 0);
	const extraIcon = metric && extraMetrics[metric];

	return (
		<Link
			to="/docs/$"
			params={{ _splat: project.slug }}
			onClick={onClick}
			style={{ "--project-color": project.color } as CSSProperties}
			className="group flex flex-col border-2 bg-fd-card p-5 text-fd-card-foreground transition-[border-color,translate] duration-150 hover:border-(--project-color) motion-safe:hover:-translate-y-1"
		>
			<div className="flex items-center gap-4">
				<span className="grid size-14 shrink-0 place-items-center bg-(--project-color)/12 dark:bg-(--project-color)/16">
					<ProjectIcon project={project} className="size-9" />
				</span>
				<h3 className="font-bold text-xl">{project.title}</h3>
			</div>
			<p className="mt-4 mb-5 text-fd-muted-foreground">
				{project.description}
			</p>
			<ul className="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t-2 pt-4 text-fd-muted-foreground text-sm tabular-nums">
				<Stat
					icon={Download}
					label="downloads"
					value={stats.downloads}
					highlighted={metric === "downloads"}
				/>
				<Stat
					icon={Heart}
					label="stars, likes and followers"
					value={love}
					hint={`${stars ?? "–"} stars, ${likes ?? "–"} likes, ${followers ?? "–"} followers`}
				/>
				<Stat
					icon={Eye}
					label="views"
					value={stats.views}
					highlighted={metric === "views"}
				/>
				{extraIcon && (
					<Stat
						icon={extraIcon}
						label={metric}
						value={stats[metric]}
						highlighted
					/>
				)}
			</ul>
		</Link>
	);
}

/** Shows a project that is not released yet, without a link or numbers. */
export function ComingSoonCard({ project }: { project: Project }) {
	return (
		<div className="flex flex-col border-2 border-dashed p-5 text-fd-muted-foreground">
			<div className="flex items-center gap-4">
				<span className="grid size-14 shrink-0 place-items-center bg-fd-muted">
					<project.icon aria-hidden="true" className="size-9 opacity-60" />
				</span>
				<h3 className="font-bold text-xl">{project.title}</h3>
			</div>
			<p className="mt-4 mb-5">{project.description}</p>
			<p className="mt-auto border-t-2 border-dashed pt-4 font-semibold text-sm">
				Coming soon
			</p>
		</div>
	);
}
