import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "fumadocs-ui/components/ui/popover";
import type { ReactNode } from "react";

interface HintProps {
	/** What to show when hovering, focusing and pressing, or tapping the content */
	text: string;
	children: ReactNode;
}

/** Explains a short piece of text without taking up space. */
export function Hint({ text, children }: HintProps) {
	return (
		<Popover>
			<PopoverTrigger
				openOnHover
				delay={100}
				className="cursor-help underline decoration-dotted underline-offset-4"
			>
				{children}
			</PopoverTrigger>
			<PopoverContent className="w-72 bg-fd-popover">{text}</PopoverContent>
		</Popover>
	);
}
