import type { Project } from "@/lib/projects";

interface ProjectIconProps {
	project: Project;
	className?: string;
}

export function ProjectIcon({ project, className }: ProjectIconProps) {
	if (!project.modrinth) {
		return (
			<project.icon
				aria-hidden="true"
				className={className}
				style={{ color: project.color }}
			/>
		);
	}
	return (
		<img
			src={`/project-icon/${project.slug}`}
			alt=""
			width={96}
			height={96}
			className={className}
		/>
	);
}
