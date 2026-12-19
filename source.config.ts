import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";
import { transformerCommandColor } from "./src/lib/command-transformer.ts";

export default defineConfig({
	mdxOptions: {
		rehypeCodeOptions: {
			themes: {
				light: "github-light",
				dark: "github-dark",
			},
			langAlias: {
				command: "text",
			},
			transformers: [transformerCommandColor()],
		},
		remarkPlugins: [remarkMdxMermaid],
	},
});
