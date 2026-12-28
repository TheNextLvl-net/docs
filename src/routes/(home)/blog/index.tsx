import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Code, File, FileText, RotateCcw } from "lucide-react";
import { usePostHog } from "posthog-js/react";
import { useState } from "react";
import { getBlogPosts } from "@/lib/blog";

export const Route = createFileRoute("/(home)/blog/")({
	component: RouteComponent,
	loader: async () => await getBlogPosts(),
});

type Category = "devlog" | "updates" | "other";

const categoryIcons: Record<string, React.ReactNode> = {
	"All Posts": <BookOpen className="w-4 h-4" />,
	devlog: <Code className="w-4 h-4" />,
	updates: <RotateCcw className="w-4 h-4" />,
	other: <FileText className="w-4 h-4" />,
};

function RouteComponent() {
	const posts = Route.useLoaderData();
	const posthog = usePostHog();
	const [selectedCategory, setSelectedCategory] = useState("All Posts");

	const categories = [
		"All Posts",
		...[...new Set(posts.map((post) => post.data.category))].filter(
			(category): category is Category => Boolean(category),
		),
	];

	const filteredPosts =
		selectedCategory === "All Posts"
			? posts
			: posts.filter((post) => post.data.category === selectedCategory);

	return (
		<main className="mx-auto w-full max-w-(--fd-layout-width) px-4 pb-20">
			<header className="py-14">
				<h1 className="font-extrabold text-4xl tracking-tight md:text-5xl">
					Blog
				</h1>
				<p className="mt-4 text-fd-muted-foreground text-lg">
					What is new, what we are building and what we learned along the way.
				</p>
			</header>

			<fieldset className="mb-6 flex flex-wrap gap-1.5 text-sm">
				<legend className="sr-only">Filter posts</legend>
				{categories.map((category) => (
					<button
						key={category}
						type="button"
						aria-pressed={selectedCategory === category}
						onClick={() => {
							setSelectedCategory(category);
							posthog?.capture("blog_category_filtered", { category });
						}}
						className="flex cursor-pointer items-center gap-2 border-2 bg-fd-card px-3 py-1.5 font-medium text-fd-muted-foreground capitalize transition-colors hover:text-fd-foreground aria-pressed:border-fd-primary aria-pressed:bg-fd-primary aria-pressed:text-fd-primary-foreground"
					>
						{categoryIcons[category] ?? <File className="size-4" />}
						{category}
					</button>
				))}
			</fieldset>

			<section className="space-y-5">
				{filteredPosts.map((post) => (
					<Link
						to={post.url}
						key={post.path}
						className="block border-2 bg-fd-card p-6 transition-[border-color,translate] duration-150 hover:border-fd-primary motion-safe:hover:-translate-y-1"
					>
						<article>
							<h2 className="text-balance font-bold text-2xl">
								{post.data.title}
							</h2>
							{post.data.description && (
								<p className="mt-2 text-fd-muted-foreground">
									{post.data.description}
								</p>
							)}
							<div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-fd-muted-foreground text-sm">
								<span className="inline-flex items-center gap-2 capitalize">
									{categoryIcons[post.data.category ?? "other"] ?? (
										<File className="size-4" />
									)}
									{post.data.category ?? "other"}
								</span>
								<time>
									{new Date(
										post.data.date ?? new Date().toISOString(),
									).toLocaleDateString("en-US", {
										month: "long",
										day: "numeric",
										year: "numeric",
									})}
								</time>
								<span>{post.data.readingTime} min read</span>
							</div>
						</article>
					</Link>
				))}
			</section>
		</main>
	);
}
