import { createFileRoute } from "@tanstack/react-router";
import { getModrinth } from "@/lib/project-stats.server";
import { getProject } from "@/lib/projects";

/** Redirects to the current icon on Modrinth, whose address changes with every new icon. */
export const Route = createFileRoute("/project-icon/$slug")({
	server: {
		handlers: {
			GET: async ({ params }) => {
				const project = getProject(params.slug);
				if (!project) return new Response("Not found", { status: 404 });

				const modrinth = await getModrinth();
				const icon = modrinth?.get(project.modrinth ?? "")?.icon_url;
				return new Response(null, {
					status: 302,
					headers: {
						Location: icon ?? "/logo.webp",
						"Cache-Control": `public, max-age=${icon ? 86400 : 60}`,
					},
				});
			},
		},
	},
});
