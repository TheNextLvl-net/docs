import { Check, TriangleAlert, X } from "lucide-react";

const frozenColor = "bg-[#d03b3b]";
const runningColor = "bg-[#0ca30c]/60";

interface TimelineProps {
	title: string;
	/** Where the time axis ends, in milliseconds */
	end: number;
	/** For how long the server is frozen and after which time the work is done, in milliseconds */
	rows: { label: string; frozen: number; done: number }[];
}

/** Shows for how long the server stands still, with a line for each tick of 50 milliseconds. */
export function FreezeTimeline({ title, end, rows }: TimelineProps) {
	const ticks = Array.from(
		{ length: Math.floor(end / 50) },
		(_, index) => index + 1,
	);
	const grid = "grid gap-x-4 sm:grid-cols-[13rem_1fr]";
	return (
		<figure className="not-prose my-6 border bg-fd-card p-4 text-fd-card-foreground">
			<figcaption className="font-medium text-sm">{title}</figcaption>
			<ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-fd-muted-foreground text-xs">
				<li className="flex items-center gap-2">
					<span className={`size-2.5 ${frozenColor}`} />
					Server is frozen
				</li>
				<li className="flex items-center gap-2">
					<span className={`size-2.5 ${runningColor}`} />
					Loading, server keeps running
				</li>
			</ul>
			<ul className="mt-4">
				{rows.map((row) => (
					<li key={row.label} className={`${grid} items-center text-xs`}>
						<span className="flex justify-between gap-2 pt-1 sm:block sm:py-1.5">
							<span className="block">{row.label}</span>
							<span className="block text-fd-muted-foreground tabular-nums">
								{row.frozen} ms frozen
							</span>
						</span>
						<span className="relative flex h-8 items-center self-stretch sm:h-auto">
							{ticks.map((tick) => (
								<span
									key={tick}
									className="absolute inset-y-0 border-fd-border border-l"
									style={{ left: `${((tick * 50) / end) * 100}%` }}
								/>
							))}
							<span
								className={`relative h-4 min-w-0.5 ${frozenColor}`}
								style={{ width: `${(row.frozen / end) * 100}%` }}
							/>
							<span
								className={`relative h-4 ${runningColor}`}
								style={{
									width: `${(Math.max(0, row.done - row.frozen) / end) * 100}%`,
								}}
							/>
						</span>
					</li>
				))}
			</ul>
			<div
				aria-hidden="true"
				className={`${grid} text-fd-muted-foreground text-xs`}
			>
				<span className="hidden sm:block" />
				<span className="relative h-5">
					<span className="absolute left-0">0</span>
					{ticks.map((tick) => (
						<span
							key={tick}
							className="absolute -translate-x-1/2 whitespace-nowrap"
							style={{ left: `${((tick * 50) / end) * 100}%` }}
						>
							{tick * 50} ms
						</span>
					))}
				</span>
			</div>
		</figure>
	);
}

const verdicts = {
	good: {
		icon: Check,
		style: "bg-[#0ca30c]/15",
		iconStyle: "text-[#087a08] dark:text-[#3fc43f]",
	},
	limited: {
		icon: TriangleAlert,
		style: "bg-[#fab219]/20",
		iconStyle: "text-[#8f6100] dark:text-[#fab219]",
	},
	bad: {
		icon: X,
		style: "bg-[#d03b3b]/15",
		iconStyle: "text-[#b52f2f] dark:text-[#f07070]",
	},
};

interface ScorecardProps {
	names: string[];
	rows: {
		title: string;
		/** One result for each name */
		results: { verdict: keyof typeof verdicts; text: string }[];
	}[];
}

/** Rates several candidates in several situations. */
export function Scorecard({ names, rows }: ScorecardProps) {
	return (
		<div className="not-prose my-6 flex flex-col gap-4 border bg-fd-card p-4 text-fd-card-foreground">
			{rows.map((row) => (
				<section key={row.title}>
					<div className="mb-1.5 font-medium text-sm">{row.title}</div>
					<ul className="grid gap-1 sm:grid-cols-3">
						{row.results.map((result, index) => {
							const { icon: Icon, style, iconStyle } = verdicts[result.verdict];
							return (
								<li
									key={names[index]}
									className={`flex items-center gap-3 px-3 py-2 ${style}`}
								>
									<Icon
										aria-hidden="true"
										className={`size-5 shrink-0 ${iconStyle}`}
									/>
									<span>
										<span className="block text-fd-muted-foreground text-xs">
											{names[index]}
										</span>
										<span className="block text-sm">{result.text}</span>
									</span>
								</li>
							);
						})}
					</ul>
				</section>
			))}
		</div>
	);
}

interface LossGridProps {
	title: string;
	/** How much was lost in each run */
	rows: { label: string; lost: number[] }[];
}

/** Shows for every run whether something was lost, and how much. */
export function LossGrid({ title, rows }: LossGridProps) {
	return (
		<figure className="not-prose my-6 border bg-fd-card p-4 text-fd-card-foreground">
			<figcaption className="font-medium text-sm">{title}</figcaption>
			<ul className="mt-3 flex flex-col gap-3 sm:gap-1">
				{rows.map((row) => (
					<li
						key={row.label}
						className="grid items-center gap-1 text-sm sm:grid-cols-[8rem_1fr]"
					>
						<span>{row.label}</span>
						<ol className="grid grid-cols-5 gap-1">
							{row.lost
								.map((lost, index) => ({ lost, run: index + 1 }))
								.map(({ lost, run }) => {
									const verdict = lost > 0 ? verdicts.bad : verdicts.good;
									return (
										<li
											key={run}
											className={`flex items-center justify-center gap-1.5 py-2 text-xs tabular-nums sm:text-sm ${verdict.style}`}
										>
											<verdict.icon
												aria-hidden="true"
												className={`hidden size-4 shrink-0 sm:block ${verdict.iconStyle}`}
											/>
											{lost} lost
										</li>
									);
								})}
						</ol>
					</li>
				))}
			</ul>
		</figure>
	);
}
