import { createServerFn } from "@tanstack/react-start";
import { loadProjectStats } from "@/lib/project-stats.server";

export const getProjectStats = createServerFn({ method: "GET" }).handler(() =>
	loadProjectStats(),
);

export type ProjectStats = Awaited<ReturnType<typeof getProjectStats>>[number];
export type Metric = Exclude<keyof ProjectStats, "slug">;
