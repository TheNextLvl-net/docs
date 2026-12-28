import { createFileRoute } from "@tanstack/react-router";
import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/source";

const server = createFromSource(source, {
	language: "english",
	// Lets the search be limited to a project
	buildIndex: (page) => ({
		id: page.url,
		url: page.url,
		title: page.data.title,
		description: page.data.description,
		structuredData: page.data.structuredData,
		tag: page.slugs[0],
	}),
});

export const Route = createFileRoute("/api/search")({
	server: {
		handlers: {
			GET: ({ request }) => server.GET(request),
		},
	},
});
