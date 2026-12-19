import { loader } from "fumadocs-core/source";
import { icons } from "lucide-react";
import { createElement } from "react";
import { blogPosts, docs } from "@/lib/collections";

function getIcon(icon: string | undefined) {
	if (!icon) {
		return;
	}
	if (icon in icons) return createElement(icons[icon as keyof typeof icons]);
}

export const source = loader({
	baseUrl: "/docs",
	source: docs.toFumadocsSource(),
	icon(icon) {
		return getIcon(icon);
	},
});

export const blog = loader(blogPosts.toFumadocsSource(), {
	baseUrl: "/blog",
	icon(icon) {
		return getIcon(icon);
	},
});
