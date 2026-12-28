import { createServerFn } from "@tanstack/react-start";
import { blog } from "@/lib/source";

export const getBlogPosts = createServerFn({
	method: "GET",
}).handler(async () => {
	const posts = blog.getPages().sort((a, b) => {
		const dateA = new Date(a.data.date ?? 0);
		const dateB = new Date(b.data.date ?? 0);
		return dateB.getTime() - dateA.getTime();
	});

	return posts.map((post) => {
		let wordCount = 0;
		post.data.structuredData.contents.forEach((content) => {
			wordCount += content.content.split(/\s+/).length;
		});

		return {
			url: post.url,
			path: post.path,
			data: {
				title: post.data.title,
				description: post.data.description,
				date: post.data.date,
				author: post.data.author,
				category: post.data.category,
				readingTime: Math.ceil(wordCount / 238),
			},
		};
	});
});

const NEW_FOR = 7 * 24 * 60 * 60 * 1000;

/** Returns the latest blog post if it was released within the last 7 days. */
export const getNewBlogPost = createServerFn({ method: "GET" }).handler(() => {
	const now = Date.now();
	const [latest] = blog
		.getPages()
		.map((post) => ({
			slug: post.slugs.join("-"),
			url: post.url,
			title: post.data.title,
			released: post.data.date.getTime(),
		}))
		.filter(({ released }) => released <= now && now - released < NEW_FOR)
		.sort((a, b) => b.released - a.released);
	return latest ?? null;
});
