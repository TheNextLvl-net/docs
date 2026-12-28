import { Link } from "@tanstack/react-router";

export function NotFound() {
	return (
		<main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
			<img
				src="/logo.webp"
				alt=""
				width={450}
				height={450}
				className="size-36"
			/>
			<h1 className="mt-6 text-balance font-extrabold text-4xl tracking-tight md:text-5xl">
				There is no page here
			</h1>
			<p className="mt-4 max-w-md text-fd-muted-foreground text-lg">
				It may have moved, or the link has a typo. You can find every plugin on
				the start page.
			</p>
			<Link
				to="/"
				className="mt-8 bg-fd-primary px-5 py-3 font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90"
			>
				Show all plugins
			</Link>
		</main>
	);
}
