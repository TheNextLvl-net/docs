import {
	Coins,
	History,
	Landmark,
	type LucideIcon,
	Percent,
	ScrollText,
	Shield,
	UserRoundCheck,
	Users,
} from "lucide-react";
import { Hint } from "@/components/mdx/hint";

const icons = {
	economy: Coins,
	banks: Landmark,
	permissions: UserRoundCheck,
	protection: Shield,
	logs: History,
	holograms: ScrollText,
	characters: Users,
	placeholders: Percent,
} satisfies Record<string, LucideIcon>;

interface PluginListProps {
	categories: {
		title: string;
		icon: keyof typeof icons;
		/** What other plugins can do with the plugins of this category */
		description: string;
		/** `url` is where to download the plugin, `hint` explains an entry without one */
		plugins: { name: string; url?: string; hint?: string }[];
	}[];
}

/** Lists plugins by category, in alphabetical order. */
export function PluginList({ categories }: PluginListProps) {
	return (
		<div className="not-prose my-6 divide-y border bg-fd-card text-fd-card-foreground">
			{categories.map((category) => {
				const Icon = icons[category.icon];
				return (
					<section
						key={category.title}
						className="grid gap-x-6 gap-y-3 p-4 sm:grid-cols-[15rem_1fr]"
					>
						<div>
							<div className="flex items-center gap-2 font-medium">
								<Icon
									aria-hidden="true"
									className="size-4 shrink-0 text-fd-primary"
								/>
								{category.title}
							</div>
							<p className="mt-1 text-fd-muted-foreground text-sm">
								{category.description}
							</p>
						</div>
						<ul className="flex flex-wrap content-start gap-1.5">
							{category.plugins
								.toSorted((a, b) => a.name.localeCompare(b.name, "en"))
								.map((plugin) => (
									<li
										key={plugin.name}
										className="border bg-fd-secondary text-fd-secondary-foreground text-sm"
									>
										{plugin.url ? (
											<a
												href={plugin.url}
												target="_blank"
												rel="noreferrer noopener"
												className="block px-2 py-1 transition-colors hover:bg-fd-accent hover:text-fd-primary"
											>
												{plugin.name}
											</a>
										) : (
											<span className="block px-2 py-1">
												{plugin.hint ? (
													<Hint text={plugin.hint}>{plugin.name}</Hint>
												) : (
													plugin.name
												)}
											</span>
										)}
									</li>
								))}
						</ul>
					</section>
				);
			})}
		</div>
	);
}
