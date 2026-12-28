import { useTrack } from "@faststats/react";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Project } from "@/lib/projects";

const closedKey = (project: Project) => `follow-banner-closed-${project.slug}`;
const clickedKey = (url: string) => `follow-banner-clicked-${url}`;

function remember(key: string) {
	try {
		localStorage.setItem(key, String(Date.now()));
	} catch {
		// Without storage the banner is never shown anyway
	}
}

function getLinks(project: Project) {
	const links = [
		{
			site: "GitHub",
			label: "Star on GitHub",
			url: `https://github.com/TheNextLvl-net/${project.github}`,
		},
	];
	if (project.modrinth) {
		links.push({
			site: "Modrinth",
			label: "Follow on Modrinth",
			url: `https://modrinth.com/project/${project.modrinth}`,
		});
	}
	if (project.hangar) {
		links.push({
			site: "Hangar",
			label: "Like on Hangar",
			url: `https://hangar.papermc.io/TheNextLvl/${project.hangar}`,
		});
	}
	return links;
}

/** Returns the links the visitor clicked on, or null if they closed the banner. */
function loadClicked(project: Project): string[] | null {
	try {
		if (localStorage.getItem(closedKey(project)) !== null) return null;
		return getLinks(project)
			.map(({ url }) => url)
			.filter((url) => localStorage.getItem(clickedKey(url)) !== null);
	} catch {
		// Without storage the banner would come back after being closed
		return null;
	}
}

/**
 * Asks to star, follow or like a project, until the visitor clicked on every link
 * or closes the banner. Needs the project as its key, as every project is on its own.
 */
export function FollowBanner({ project }: { project: Project }) {
	const [clicked, setClicked] = useState<string[] | null>(null);
	const links = getLinks(project);
	const track = useTrack();

	// In an effect, as the server does not know what the visitor clicked
	useEffect(() => setClicked(loadClicked(project)), [project]);

	if (!clicked || clicked.length === links.length) return null;

	const close = () => {
		remember(closedKey(project));
		setClicked(null);
		track("prompt_close", {
			prompt: "follow",
			project: project.slug,
			button: "x",
		});
	};

	return (
		// Shares the grid area of the page and has no height, so that it floats above
		// the page without moving it. Row 3 is where the bars of the layout end.
		<div className="sticky top-(--fd-docs-row-3) z-[5] grid h-0 justify-items-center self-start [grid-area:main] xl:top-[calc(var(--fd-docs-row-3)+--spacing(2))]">
			<div className="h-fit w-full xl:max-w-[900px] xl:px-8">
				<aside
					aria-label={`Support ${project.title}`}
					className="flex items-center gap-3 border-b bg-fd-card px-4 py-1 text-fd-muted-foreground text-xs md:px-6 md:text-sm md:max-xl:in-data-[sidebar-collapsed=true]:ps-24 xl:border xl:px-3 xl:py-2"
				>
					<div className="flex flex-1 flex-wrap gap-x-3 md:gap-x-4">
						<span className="max-md:hidden">Enjoying {project.title}?</span>
						{links.map(({ site, label, url }) => (
							<a
								key={url}
								href={url}
								target="_blank"
								rel="noreferrer noopener"
								onClick={() => {
									remember(clickedKey(url));
									setClicked(loadClicked(project));
									track("prompt_click", {
										prompt: "follow",
										project: project.slug,
										link: site,
									});
								}}
								className={`font-medium underline-offset-4 hover:underline ${clicked.includes(url) ? "text-fd-muted-foreground" : "text-fd-foreground"}`}
							>
								{label}
							</a>
						))}
					</div>
					<button
						type="button"
						aria-label="Close"
						onClick={close}
						className="-m-0.5 cursor-pointer p-0.5 transition-colors hover:text-fd-foreground"
					>
						<X aria-hidden="true" className="size-4" />
					</button>
				</aside>
			</div>
		</div>
	);
}
