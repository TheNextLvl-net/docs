import { useTrack } from "@faststats/react";
import { HandHeart, X } from "lucide-react";
import { useEffect, useState } from "react";
import { donateUrl } from "@/lib/layout.shared";

const STORAGE_KEY = "donation-prompt-shown";
const INTERVAL = 12 * 60 * 60 * 1000;
/** Lets visitors find what they came for before asking them */
const DELAY = 20_000;

/** Returns whether the prompt is due, and if so remembers that it was shown. */
function claimPrompt(): boolean {
	try {
		const last = Number(localStorage.getItem(STORAGE_KEY));
		if (Date.now() - last < INTERVAL) return false;
		localStorage.setItem(STORAGE_KEY, String(Date.now()));
		return true;
	} catch {
		// Without storage the prompt would come back on every visit
		return false;
	}
}

/** Keeps the prompt from ever being due again. */
function silencePrompt() {
	try {
		// Read back as a time that never passes
		localStorage.setItem(STORAGE_KEY, "Infinity");
	} catch {
		// Without storage the prompt is never shown anyway
	}
}

/** Asks for a donation, at most once every 12 hours, until the visitor clicks on donate. */
export function DonationPrompt() {
	const [open, setOpen] = useState(false);
	const track = useTrack();

	useEffect(() => {
		const timeout = setTimeout(() => setOpen(claimPrompt()), DELAY);
		return () => clearTimeout(timeout);
	}, []);

	if (!open) return null;

	const close = (button: "x" | "maybe later") => {
		setOpen(false);
		track("prompt_close", { prompt: "donation", button });
	};
	const donate = () => {
		silencePrompt();
		setOpen(false);
		track("prompt_click", { prompt: "donation", link: "Donate" });
	};

	return (
		<aside
			aria-labelledby="donation-prompt"
			className="fixed inset-x-4 bottom-4 z-40 border-2 bg-fd-popover p-5 text-fd-popover-foreground shadow-lg motion-safe:animate-fd-fade-in sm:left-auto sm:w-96"
		>
			<button
				type="button"
				aria-label="Close"
				onClick={() => close("x")}
				className="absolute top-3 right-3 cursor-pointer p-1 text-fd-muted-foreground transition-colors hover:text-fd-foreground"
			>
				<X aria-hidden="true" className="size-4" />
			</button>
			<h2
				id="donation-prompt"
				className="flex items-center gap-2.5 pe-8 font-bold text-lg"
			>
				<HandHeart
					aria-hidden="true"
					className="size-6 shrink-0 text-fd-primary"
				/>
				Do you like my plugins?
			</h2>
			<p className="mt-2 text-fd-muted-foreground">
				They are free and open source. If they help your server, please consider
				a donation to support my work.
			</p>
			<div className="mt-4 flex flex-wrap gap-2 font-semibold text-sm">
				<a
					href={donateUrl}
					target="_blank"
					rel="noreferrer noopener"
					onClick={donate}
					className="bg-fd-primary px-4 py-2.5 text-fd-primary-foreground transition-opacity hover:opacity-90"
				>
					Donate
				</a>
				<button
					type="button"
					onClick={() => close("maybe later")}
					className="cursor-pointer border-2 px-4 py-2 transition-colors hover:bg-fd-accent"
				>
					Maybe later
				</button>
			</div>
		</aside>
	);
}
