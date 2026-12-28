import { SiGithub } from "@icons-pack/react-simple-icons";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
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
import { type CSSProperties, use } from "react";
import { FollowBanner } from "@/components/follow-banner";
import { FreezeTimeline, LossGrid, Scorecard } from "@/components/mdx/charts";
import { Hint } from "@/components/mdx/hint";
import { Mermaid } from "@/components/mdx/mermaid";
import { PluginList } from "@/components/mdx/plugin-list";
import { ProjectIcon } from "@/components/project-icon";
import { docsClient } from "@/lib/collections";
import { baseOptions } from "@/lib/layout.shared";
import { getFullTitle, getProject } from "@/lib/projects";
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
					title: loaderData.fullTitle,
				},
				{
					name: "description",
					content: loaderData.description,
				},
				{
					property: "og:title",
					content: loaderData.fullTitle,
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
					content: loaderData.fullTitle,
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
			fullTitle: getFullTitle(slugs, page.data.title),
			description: page.data.description,
			pageTree: await source.serializePageTree(source.getPageTree()),
		};
	});

function DocsContent({ path }: { path: string }) {
	const data = Route.useLoaderData();
	const page = docsClient.getPage(path);
	if (!page) throw notFound();

	const { toc } = use(page.load());
	const MDX = page.body;
	const project = getProject(data.slugs[0]);
	const isOverview = data.slugs.length === 1;

	return (
		<DocsPage
			toc={toc.filter((item) => item.depth > 1)}
			breadcrumb={{ enabled: false }}
		>
			<header className="flex items-center gap-5">
				{project && isOverview && (
					<span
						className="grid size-18 shrink-0 place-items-center bg-(--project-color)/12 dark:bg-(--project-color)/16"
						style={{ "--project-color": project.color } as CSSProperties}
					>
						<ProjectIcon project={project} className="size-11" />
					</span>
				)}
				<div>
					{project && !isOverview && (
						<Link
							to="/docs/$"
							params={{ _splat: project.slug }}
							className="mb-2 flex w-fit items-center gap-2 font-semibold text-fd-muted-foreground text-sm transition-colors hover:text-fd-foreground"
						>
							<ProjectIcon project={project} className="size-5" />
							{project.title}
						</Link>
					)}
					<DocsTitle className="text-balance font-extrabold text-4xl tracking-tight">
						{project && isOverview ? project.title : data.title}
					</DocsTitle>
				</div>
			</header>
			<DocsDescription className="mb-0">{data.description}</DocsDescription>

			<a
				href={`https://github.com/TheNextLvl-net/docs/blob/main/content/docs/${data.path}`}
				rel="noreferrer noopener"
				target="_blank"
				className="mb-6 flex w-fit items-center gap-2 border-2 bg-fd-card px-3 py-2 font-medium text-fd-secondary-foreground text-sm transition-colors hover:text-fd-accent-foreground hover:bg-fd-accent"
			>
				<SiGithub className="size-4" /> Edit on GitHub
			</a>
			<DocsBody className="docs-body">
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
	const project = getProject(data.slugs[0]);

	return (
		<DocsLayout {...baseOptions} tree={pageTree} tabs={tabOptions}>
			{project && <FollowBanner key={project.slug} project={project} />}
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
		const project = getProject(url.split("/")[2]);
		return {
			...option,
			url,
			icon: project ? (
				<ProjectIcon project={project} className="size-full" />
			) : (
				option.icon
			),
		};
	},
};
