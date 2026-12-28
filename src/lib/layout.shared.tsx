import { SiDiscord } from "@icons-pack/react-simple-icons";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { HandHeart, RssIcon } from "lucide-react";

export const donateUrl = "https://github.com/sponsors/NonSwag";

/**
 * Shared layout configurations
 *
 * you can customise layouts individually from:
 * Home Layout: app/(home)/layout.tsx
 * Docs Layout: app/docs/layout.tsx
 */
export const baseOptions: BaseLayoutProps = {
	nav: {
		title: (
			<>
				<img src="/logo.webp" alt="TheNextLvl" width={24} height={24} />
				TheNextLvl
			</>
		),
	},
	links: [
		{
			type: "icon",
			label: "Donate",
			icon: <HandHeart />,
			text: "Donate",
			url: donateUrl,
			external: true,
		},
		{
			type: "icon",
			label: "Blog",
			icon: <RssIcon />,
			text: "Blog",
			url: "/blog",
		},
		{
			type: "icon",
			label: "Discord",
			icon: <SiDiscord />,
			text: "Discord",
			url: "https://thenextlvl.net/discord",
			external: true,
		},
	],
	githubUrl: "https://github.com/TheNextLvl-net",
};
