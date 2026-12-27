import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { PathUtils } from "fumadocs-core/source";
import type { TOCItemType } from "fumadocs-core/toc";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { use } from "react";
import { blogClient } from "@/lib/collections";
import { blog } from "@/lib/source";

export const Route = createFileRoute("/(home)/blog/$slug")({
	component: RouteComponent,
	loader: async ({ params }) => {
		const data = await serverLoader({ data: params.slug });
		await blogClient.get(data.path)?.preload();
		return data;
	},
	head: ({ loaderData }) => {
		if (!loaderData) return {};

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
					name: "keywords",
					content: loaderData.keywords?.join(", "),
				},
				{
					property: "og:type",
					content: "article",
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
					property: "article:published_time",
					content: loaderData.lastModified,
				},
				{
					name: "twitter:card",
					content: "summary",
				},
				{
					name: "twitter:title",
					content: loaderData.title,
				},
				{
					name: "twitter:description",
					content: loaderData.description,
				},
			],
		};
	},
});

const serverLoader = createServerFn({
	method: "GET",
})
	.validator((slug: string) => slug)
	.handler(async ({ data: slug }) => {
		const page = blog.getPage([slug]);
		if (!page) throw notFound();

		let wordCount = 0;
		page.data.structuredData.contents.forEach((content) => {
			wordCount += content.content.split(/\s+/).length;
		});

		const creationDate = page.data.date;
		return {
			path: page.path,
			title: page.data.title,
			description: page.data.description,
			author: page.data.author,
			keywords: page.data.keywords,
			lastModified:
				creationDate?.toISOString() ??
				creationDate?.toISOString() ??
				PathUtils.basename(page.path, PathUtils.extname(page.path)),
			readingTime: Math.ceil(wordCount / 238),
		};
	});

function TableOfContents({ toc }: { toc: TOCItemType[] }) {
	if (toc.length === 0) return null;

	return (
		<aside className="hidden lg:block">
			<div className="sticky top-24 border-2 bg-fd-card p-5">
				<h3 className="mb-3 font-bold">On this page</h3>
				<nav className="space-y-1">
					{toc.map((item) => (
						<Link
							key={item.url}
							to={item.url}
							className="block rounded-md py-1.5 text-sm text-fd-muted-foreground hover:text-fd-foreground"
							style={{ paddingLeft: `${(item.depth - 1) * 12}px` }}
						>
							{item.title}
						</Link>
					))}
				</nav>
			</div>
		</aside>
	);
}

function BlogContent({ path }: { path: string }) {
	const page = blogClient.get(path);
	if (!page) throw notFound();

	const { toc } = use(page.load());
	const MDX = page.body;

	return (
		<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
			<article className="prose max-w-3xl">
				<MDX components={defaultMdxComponents} />
			</article>
			<TableOfContents toc={toc} />
		</div>
	);
}

function RouteComponent() {
	const data = Route.useLoaderData();

	return (
		<>
			<header className="border-b-2">
				<div className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-12 md:py-16">
					<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
						<div className="max-w-3xl">
							<nav className="mb-6 text-sm text-fd-muted-foreground">
								<Link className="hover:text-fd-foreground" to="/blog">
									Blog
								</Link>
								<span className="mx-2">/</span>
								<span className="text-fd-foreground">{data.title}</span>
							</nav>
							<h1 className="text-balance font-extrabold text-4xl tracking-tight md:text-5xl">
								{data.title}
							</h1>
							{data.description && (
								<p className="mt-4 text-lg leading-relaxed text-fd-muted-foreground">
									{data.description}
								</p>
							)}
							<div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-fd-muted-foreground">
								{data.author && (
									<div className="flex items-center gap-2">
										<span className="text-fd-muted-foreground">By</span>
										<span className="font-medium text-fd-foreground">
											{data.author}
										</span>
									</div>
								)}
								<div className="h-4 w-px bg-fd-muted-foreground" />
								<time>
									{new Date(data.lastModified).toLocaleDateString("en-US", {
										month: "long",
										day: "numeric",
										year: "numeric",
									})}
								</time>
								<div className="h-4 w-px bg-fd-muted-foreground" />
								<span className="text-sm text-fd-muted-foreground">
									{data.readingTime} min read
								</span>
							</div>
						</div>
					</div>
				</div>
			</header>

			<main className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-10">
				<BlogContent path={data.path} />
			</main>
		</>
	);
}
