import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { defineCollections, defineDocs } from "fumadocs-mdx/macro";
import { z } from "zod";

export const docs = defineDocs({
	dir: "content/docs",
	docs: {
		async: false,
		schema: pageSchema,
	},
	meta: {
		schema: metaSchema,
	},
});

export const blogPosts = defineCollections({
	type: "doc",
	dir: "content/blog",
	async: false,
	schema: pageSchema.extend({
		author: z.string(),
		category: z.enum(["devlog", "updates", "other"]),
		keywords: z.string().array().optional(),
		date: z.string().transform((val) => new Date(val)),
	}),
});

export const docsClient = docs.client();
export const blogClient = blogPosts.client();
