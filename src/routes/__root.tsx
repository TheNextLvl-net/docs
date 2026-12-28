/// <reference types="vite/client" />

import { Analytics } from "@faststats/react";
import { clickSignals } from "@faststats/react/clicks";
import { cspViolations } from "@faststats/react/csp";
import { errorTracking } from "@faststats/react/error";
import { sessionReplay } from "@faststats/react/replay";
import { webVitals } from "@faststats/react/web-vitals";
import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { RootProvider } from "fumadocs-ui/provider/tanstack";
import type { ReactNode } from "react";
import { BlogBanner } from "@/components/blog-banner";
import { DonationPrompt } from "@/components/donation-prompt";
import { NotFound } from "@/components/not-found";
import SearchDialog from "@/components/search";
import { getNewBlogPost } from "@/lib/blog";
import globalCss from "./../global.css?url";

/** Loads Microsoft Clarity, copied from the setup page of the project */
const CLARITY_SCRIPT = `(function(c,l,a,r,i,t,y){
	c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
	t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
	y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "10077z6iimj");`;

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "TheNextLvl",
			},
			{
				name: "description",
				content:
					"TheNextLvl is a community-driven Minecraft server that provides a safe and fun environment for players of all ages.",
			},
		],
		links: [
			{ rel: "stylesheet", href: globalCss },
			{ rel: "icon", href: "/favicon.ico" },
			{ rel: "icon", href: "/favicon-16x16.png", sizes: "16x16" },
			{ rel: "icon", href: "/favicon-32x32.png", sizes: "32x32" },
			{ rel: "icon", href: "/android-chrome-192x192.png", sizes: "192x192" },
			{ rel: "icon", href: "/android-chrome-512x512.png", sizes: "512x512" },
			{ rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
		],
		scripts: [{ children: CLARITY_SCRIPT }],
	}),
	loader: () => getNewBlogPost(),
	staleTime: 10 * 60_000,
	component: RootComponent,
	notFoundComponent: NotFound,
});

function RootComponent() {
	const newPost = Route.useLoaderData();

	return (
		<RootDocument>
			{newPost && <BlogBanner post={newPost} />}
			<Outlet />
			<DonationPrompt />
		</RootDocument>
	);
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
	return (
		<html lang="en">
			<head>
				<HeadContent />
				{import.meta.env.VITE_FASTSTATS_SITEKEY && (
					<Analytics
						siteKey={import.meta.env.VITE_FASTSTATS_SITEKEY}
						extensions={[
							errorTracking(),
							webVitals(),
							sessionReplay(),
							clickSignals(),
							cspViolations(),
						]}
					/>
				)}
				<script
					src="https://cdn.databuddy.cc/databuddy.js"
					data-client-id="07b2cf02-d140-40e2-afe6-68deb1dea8a2"
					crossOrigin="anonymous"
					data-track-performance
					data-track-web-vitals
					async
				></script>
			</head>
			<body>
				<RootProvider search={{ SearchDialog }}>{children}</RootProvider>
				<Scripts />
			</body>
		</html>
	);
}
