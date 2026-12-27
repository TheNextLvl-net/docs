import { SiGithub } from "@icons-pack/react-simple-icons";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import type * as PageTree from "fumadocs-core/page-tree";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import {
	DocsBody,
	DocsDescription,
	DocsPage,
	DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import type { GetLayoutTabsOptions } from "fumadocs-ui/layouts/shared";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { usePostHog } from "posthog-js/react";
import { use } from "react";
import { FreezeTimeline, LossGrid, Scorecard } from "@/components/mdx/charts";
import { Hint } from "@/components/mdx/hint";
import { Mermaid } from "@/components/mdx/mermaid";
import { PluginList } from "@/components/mdx/plugin-list";
import { docsClient } from "@/lib/collections";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";

export const Route = createFileRoute("/docs/$")({
	component: Page,
	loader: async ({ params }) => {
		const slugs = params._splat?.split("/") ?? [];
		const data = await serverLoader({ data: slugs });
		await docsClient.getPage(data.path)?.preload();
		return data;
	},
	head: ({ loaderData }) => {
		if (!loaderData) return {};
		const ogImageUrl = `/docs-og/${loaderData.slugs.join("/")}/image.png`;

		return {
			meta: [
				{
					title: loaderData.title,
				},
				{
					name: "description",
					content: loaderData.description,
				},
				{
					property: "og:title",
					content: loaderData.title,
				},
				{
					property: "og:description",
					content: loaderData.description,
				},
				{
					property: "og:image",
					content: ogImageUrl,
				},
				{
					property: "og:image:width",
					content: "1200",
				},
				{
					property: "og:image:height",
					content: "630",
				},
				{
					name: "twitter:card",
					content: "summary_large_image",
				},
				{
					name: "twitter:title",
					content: loaderData.title,
				},
				{
					name: "twitter:description",
					content: loaderData.description,
				},
				{
					name: "twitter:image",
					content: ogImageUrl,
				},
			],
		};
	},
});

const serverLoader = createServerFn({
	method: "GET",
})
	.validator((slugs: string[]) => slugs)
	.handler(async ({ data: slugs }) => {
		const page = source.getPage(slugs);
		if (!page) throw notFound();

		return {
			path: page.path,
			slugs,
			title: page.data.title,
			description: page.data.description,
			pageTree: await source.serializePageTree(source.getPageTree()),
		};
	});

function DocsContent({ path }: { path: string }) {
	const data = Route.useLoaderData();
	const posthog = usePostHog();
	const page = docsClient.getPage(path);
	if (!page) throw notFound();

	const { toc } = use(page.load());
	const MDX = page.body;

	return (
		<DocsPage toc={toc}>
			<DocsTitle>{data.title}</DocsTitle>
			<DocsDescription className="mb-0">{data.description}</DocsDescription>

			<a
				href={`https://github.com/TheNextLvl-net/docs/blob/main/content/docs/${data.path}`}
				rel="noreferrer noopener"
				target="_blank"
				className="mb-8 w-fit border flex items-center gap-2 rounded-md p-2 font-medium text-xs text-fd-secondary-foreground hover:text-fd-accent-foreground hover:bg-fd-accent"
				onClick={() => posthog?.capture("documentation_edit_requested")}
			>
				<SiGithub className="size-4" /> Edit on GitHub
			</a>
			<DocsBody>
				<MDX
					components={{
						...defaultMdxComponents,
						FreezeTimeline,
						Hint,
						LossGrid,
						PluginList,
						Scorecard,
						Mermaid,
					}}
				/>
			</DocsBody>
		</DocsPage>
	);
}

function Page() {
	const data = Route.useLoaderData();
	const { pageTree } = useFumadocsLoader(data);

	return (
		<DocsLayout {...baseOptions} tree={pageTree} tabs={tabOptions}>
			<DocsContent path={data.path} />
		</DocsLayout>
	);
}

// fumadocs picks the first page child as the tab url, which is the external
// GitHub link in our meta.json files; use the first internal page instead
function findInternalUrl(folder: PageTree.Folder): string | undefined {
	if (folder.index && !folder.index.external) return folder.index.url;
	for (const child of folder.children) {
		if (child.type === "page" && !child.external) return child.url;
		if (child.type === "folder") {
			const url = findInternalUrl(child);
			if (url) return url;
		}
	}
}

const tabOptions: GetLayoutTabsOptions = {
	transform(option, node) {
		const url = findInternalUrl(node);
		if (!url) return null;
		return {
			...option,
			url,
			icon: node.icon ? (
				<div className="size-full [&_svg]:size-full max-md:p-1.5 max-md:rounded-md max-md:border max-md:bg-fd-secondary">
					{node.icon}
				</div>
			) : (
				option.icon
			),
		};
	},
};
