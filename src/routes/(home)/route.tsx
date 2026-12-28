import { SiDiscord } from "@icons-pack/react-simple-icons";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { HandHeart, RssIcon } from "lucide-react";
import { baseOptions, donateUrl } from "@/lib/layout.shared";

export const Route = createFileRoute("/(home)")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<HomeLayout
			{...baseOptions}
			// The navigation and the pages share this width, so that their edges line up.
			// Pages without long texts can ask for more with data-wide.
			className="[--fd-layout-width:72rem] has-data-wide:[--fd-layout-width:87.5rem]"
			links={[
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
					icon: <RssIcon />,
					text: "Blog",
					url: "/blog",
				},
				{
					type: "icon",
					icon: <SiDiscord />,
					text: "Discord",
					url: "/discord",
					external: true,
				},
			]}
		>
			<Outlet />
		</HomeLayout>
	);
}
