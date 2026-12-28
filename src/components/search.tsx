import { useTrack } from "@faststats/react";
import { useLocation } from "@tanstack/react-router";
import { useFetchSearch } from "fumadocs-core/search/client";
import {
	SearchDialog,
	SearchDialogClose,
	SearchDialogContent,
	SearchDialogHeader,
	SearchDialogIcon,
	SearchDialogInput,
	SearchDialogList,
	SearchDialogOverlay,
	type SearchItemType,
	type SharedProps,
} from "fumadocs-ui/components/dialog/search";
import { usePostHog } from "posthog-js/react";
import { useEffect } from "react";
import { getProject } from "@/lib/projects";

// Wait until the user stops typing so partial queries aren't tracked.
const TRACK_DELAY_MS = 1000;

export default function DocsSearchDialog(props: SharedProps) {
	// Within the docs of a project only that project is searched, elsewhere all are
	const project = useLocation({
		select: ({ pathname }) => {
			const [, section, slug] = pathname.split("/");
			return section === "docs" ? getProject(slug)?.slug : undefined;
		},
	});
	const search = useFetchSearch({ api: "/api/search", tag: project });
	const posthog = usePostHog();
	const track = useTrack();
	const { data, isLoading } = search;

	useEffect(() => {
		const query = data?.query.trim();
		if (isLoading || !query) return;
		const timeout = setTimeout(() => {
			track("search", { query, results: data?.items.length ?? 0 });
		}, TRACK_DELAY_MS);
		return () => clearTimeout(timeout);
	}, [data, isLoading, track]);

	function onSelect(item: SearchItemType) {
		if (item.type === "action") return;
		track("search_result_click", {
			query: search.search.trim(),
			url: item.url,
			type: item.type,
		});
		posthog?.capture("search_result_selected", {
			result_type: item.type,
			result_count: data?.items.length ?? 0,
		});
	}

	return (
		<SearchDialog {...search} {...props} onSelect={onSelect}>
			<SearchDialogOverlay />
			<SearchDialogContent>
				<SearchDialogHeader>
					<SearchDialogIcon />
					<SearchDialogInput
						placeholder={`Search ${getProject(project)?.title ?? "all plugins"}`}
					/>
					<SearchDialogClose />
				</SearchDialogHeader>
				<SearchDialogList />
			</SearchDialogContent>
		</SearchDialog>
	);
}
