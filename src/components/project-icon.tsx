import type { Project } from "@/lib/projects";

interface ProjectIconProps {
	project: Project;
	className?: string;
}

export function ProjectIcon({ project, className }: ProjectIconProps) {
	return (
		<project.icon
			aria-hidden="true"
			className={className}
			style={{ color: project.color }}
		/>
	);
}
