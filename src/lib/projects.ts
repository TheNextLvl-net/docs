import {
	Archive,
	BadgeDollarSign,
	Command,
	Earth,
	Group,
	type LucideIcon,
	Paintbrush,
	ScanText,
	Shell,
	ShieldPlus,
	ShieldUser,
	Users,
	Video,
	Wrench,
} from "lucide-react";

export interface Project {
	/** Name of the folder in content/docs */
	slug: string;
	title: string;
	description: string;
	/** The same icon and color as on Modrinth */
	icon: LucideIcon;
	color: string;
	/** Name of the GitHub repository */
	github: string;
	/** Project id on Modrinth, left out as long as the project is not public */
	modrinth?: string;
	/** Project name on Hangar */
	hangar?: string;
	/** Not released yet, shown grayed out after all other projects */
	comingSoon?: boolean;
}

/** Ordered by clicks, which is the order used when the live click counts are unavailable. */
export const projects: Project[] = [
	{
		slug: "worlds",
		title: "Worlds",
		description: "Create, import, clone and back up as many worlds as you like",
		icon: Earth,
		color: "#22c55e",
		github: "worlds",
		modrinth: "gBIw3Gvy",
		hangar: "Worlds",
	},
	{
		slug: "portals",
		title: "Portals",
		description:
			"Create custom portals to travel between your worlds and servers",
		icon: Shell,
		color: "#a855f7",
		github: "portals",
		modrinth: "R2dgUCYq",
		hangar: "Portals",
	},
	{
		slug: "holograms",
		title: "Holograms",
		description: "Show floating text, items and blocks anywhere in your world",
		icon: ScanText,
		color: "#3b82f6",
		github: "holograms",
		modrinth: "yWs5IQBz",
		hangar: "Holograms",
	},
	{
		slug: "perworlds",
		title: "PerWorlds",
		description:
			"Give every world its own inventories, a modern alternative to Multiverse-Inventories",
		icon: Group,
		color: "#22c55e",
		github: "per-worlds",
		modrinth: "lpfQmSV2",
		hangar: "PerWorlds",
	},
	{
		slug: "characters",
		title: "Characters",
		description: "Bring your server to life with fully featured NPCs",
		icon: Users,
		color: "#f97316",
		github: "characters",
		modrinth: "oeBa7ep1",
		hangar: "Characters",
	},
	{
		slug: "tweaks",
		title: "Tweaks",
		description: "The everyday commands your server needs, like Essentials",
		icon: Wrench,
		color: "#9ca3af",
		github: "tweaks",
		modrinth: "HLkJsjy0",
		hangar: "Tweaks",
	},
	{
		slug: "protect",
		title: "Protect",
		description: "Protect areas of your world, with a robust API",
		icon: ShieldUser,
		color: "#9b0da0",
		github: "protect",
		modrinth: "YNoH2pBx",
		hangar: "Protect",
	},
	{
		slug: "serviceio",
		title: "ServiceIO",
		description: "A modern drop-in replacement for Vault",
		icon: Archive,
		color: "#fbbf24",
		github: "service-io",
		modrinth: "MNPyHOe7",
		hangar: "ServiceIO",
	},
	{
		slug: "commander",
		title: "Commander",
		description: "Hide or remove commands and change who can use them",
		icon: Command,
		color: "#ffaf0c",
		github: "commander",
		modrinth: "USLuwMUi",
		hangar: "CommandControl",
	},
	{
		slug: "economist",
		title: "Economist",
		description: "A modern economy for your server",
		icon: BadgeDollarSign,
		color: "#fbbf24",
		github: "economist",
		modrinth: "VQ63EMAa",
		hangar: "Economist",
	},
	{
		slug: "redprotect",
		title: "RedProtect",
		description: "Stop redstone clocks before they lag your server",
		icon: ShieldPlus,
		color: "#ef4444",
		github: "red-protect",
		modrinth: "loXscTUV",
		hangar: "RedProtect",
	},
	{
		slug: "gopaintadvanced",
		title: "goPaintAdvanced",
		description: "Paint your builds with brushes, a fast and modern goPaint",
		icon: Paintbrush,
		color: "#3b82f6",
		github: "goPaintAdvanced",
		modrinth: "a2wQ6jIv",
		hangar: "goPaintAdvanced",
	},
	{
		slug: "creativeutilities",
		title: "CreativeUtilities",
		description: "Handy tools that make building in creative mode easier",
		icon: Wrench,
		color: "#7d7d7d",
		github: "creative-utilities",
		modrinth: "zAcZq5oV",
		hangar: "CreativeUtilities",
	},
	{
		slug: "cinematics",
		title: "Cinematics",
		description: "Record camera movements and play them to your players",
		icon: Video,
		color: "#22c55e",
		github: "cinematics",
		comingSoon: true,
	},
];

export function getProject(slug: string | undefined): Project | undefined {
	return projects.find((project) => project.slug === slug);
}

/** Names the project of a page, as many projects have pages with the same title. */
export function getFullTitle(slugs: string[], title: string): string {
	const project = getProject(slugs[0]);
	if (!project) return title;
	return slugs.length === 1 ? project.title : `${title} – ${project.title}`;
}
