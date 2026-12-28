import { useTrack } from "@faststats/react";
import { Link, useLocation } from "@tanstack/react-router";
import { Banner } from "fumadocs-ui/components/banner";
import { ArrowRight } from "lucide-react";

interface BlogBannerProps {
	post: { slug: string; url: string; title: string };
}

/** Announces a new blog post until the visitor closes the banner. */
export function BlogBanner({ post }: BlogBannerProps) {
	const isReading = useLocation({
		select: ({ pathname }) => pathname.replace(/\/$/, "") === post.url,
	});
	const track = useTrack();
	if (isReading) return null;

	return (
		<Banner
			key={post.slug}
			id={`blog-${post.slug}`}
			onClick={({ target }) => {
				// The banner brings its own close button, which has no callback
				if (target instanceof Element && target.closest("button")) {
					track("prompt_close", {
						prompt: "blog",
						post: post.slug,
						button: "x",
					});
				}
			}}
			className="bg-fd-primary pe-12 text-fd-primary-foreground [&>button]:text-fd-primary-foreground"
		>
			<Link
				to={post.url}
				onClick={() =>
					track("prompt_click", {
						prompt: "blog",
						post: post.slug,
						link: "Blog post",
					})
				}
				className="group flex min-w-0 items-center gap-2"
			>
				<span className="shrink-0 font-bold">New blog post:</span>
				<span className="truncate underline-offset-4 group-hover:underline">
					{post.title}
				</span>
				<ArrowRight aria-hidden="true" className="size-4 shrink-0" />
			</Link>
		</Banner>
	);
}
