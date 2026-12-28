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
