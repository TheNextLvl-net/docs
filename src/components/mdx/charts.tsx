import { Check, TriangleAlert, X } from "lucide-react";
import type { ReactNode } from "react";

const colors = [
	"bg-[#257de0] dark:bg-[#338ced]",
	"bg-[#f47230] dark:bg-[#e76624]",
	"bg-[#00b894] dark:bg-[#00a888]",
];

const frozenColor = "bg-[#d03b3b]";
const loadingColor = "bg-fd-muted-foreground/30";

interface LegendEntry {
	name: string;
	color: string;
}

function toLegend(series: string[]): LegendEntry[] {
	return series.map((name, index) => ({ name, color: colors[index] }));
}

function Figure({
	title,
	legend,
	children,
}: {
	title: string;
	legend: LegendEntry[];
	children: ReactNode;
}) {
	return (
		<figure className="not-prose my-6 border bg-fd-card p-4 text-fd-card-foreground">
			<figcaption className="font-medium text-sm">{title}</figcaption>
			{legend.length > 1 && (
				<ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-fd-muted-foreground text-xs">
					{legend.map((entry) => (
						<li key={entry.name} className="flex items-center gap-2">
							<span className={`size-2.5 ${entry.color}`} />
							{entry.name}
						</li>
					))}
				</ul>
			)}
			{children}
		</figure>
	);
}

interface BarChartProps {
	title: string;
	series: string[];
	/** What is measured. Every column has its own scale, which starts at zero */
	columns: { title: string; unit: string }[];
	groups: {
		title: string;
		/** `series` is a position in the series, `values` has one value for each column */
		bars: { label: string; series: number; values: number[] }[];
	}[];
}

/** Horizontal bars, with one column for each thing that was measured. */
export function BarChart({ title, series, columns, groups }: BarChartProps) {
	const bars = groups.flatMap((group) => group.bars);
	const max = columns.map((_, index) =>
		Math.max(...bars.map((bar) => bar.values[index])),
	);
	const grid =
		columns.length > 1
			? "grid grid-cols-2 gap-x-4 sm:grid-cols-[9rem_1fr_1fr]"
			: "grid grid-cols-1 gap-x-4 sm:grid-cols-[13rem_1fr]";
	const wide = columns.length > 1 ? "col-span-2 sm:col-span-1" : "";
	return (
		<Figure title={title} legend={toLegend(series)}>
			{columns.length > 1 && (
				<div className={`${grid} mt-4 font-medium text-xs`}>
					<span className={`${wide} hidden sm:block`} />
					{columns.map((column) => (
						<span key={column.title}>{column.title}</span>
					))}
				</div>
			)}
			{groups.map((group) => (
				<div key={group.title} className="mt-3">
					<div className="mb-1 text-sm">{group.title}</div>
					<ul>
						{group.bars.map((bar) => (
							<li
								key={bar.label}
								className={`${grid} items-center py-1 text-xs`}
							>
								<span className={`${wide} text-fd-muted-foreground`}>
									{bar.label}
								</span>
								{columns.map((column, index) => (
									<span
										key={column.title}
										className="flex items-center gap-2 pr-16"
									>
										<span
											className={`h-3.5 min-w-0.5 shrink-0 ${colors[bar.series]}`}
											style={{
												width: `${(bar.values[index] / max[index]) * 100}%`,
											}}
										/>
										<span className="whitespace-nowrap tabular-nums">
											{bar.values[index]} {column.unit}
										</span>
									</span>
								))}
							</li>
						))}
					</ul>
				</div>
			))}
		</Figure>
	);
}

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
		<Figure
			title={title}
			legend={[
				{ name: "Server is frozen", color: frozenColor },
				{ name: "Loading, server keeps running", color: loadingColor },
			]}
		>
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
								className={`relative h-4 ${loadingColor}`}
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
		</Figure>
	);
}

interface UnitChartProps {
	title: string;
	series: string[];
	/** Draws `count` filled squares, and empty ones up to `total` */
	rows: {
		label: string;
		result: string;
		series: number;
		count: number;
		total?: number;
	}[];
}

/** Draws one square for each thing that was counted. */
export function UnitChart({ title, series, rows }: UnitChartProps) {
	return (
		<Figure title={title} legend={toLegend(series)}>
			<ul className="mt-3">
				{rows.map((row) => (
					<li
						key={row.label}
						className="grid items-center gap-x-4 gap-y-1 py-2 text-xs sm:grid-cols-[13rem_1fr]"
					>
						<span>
							<span className="block">{row.label}</span>
							<span className="block text-fd-muted-foreground">
								{row.result}
							</span>
						</span>
						<span
							aria-hidden="true"
							className="grid w-fit grid-cols-[repeat(25,auto)] gap-0.5"
						>
							{Array.from(
								{ length: Math.max(row.count, row.total ?? 0) },
								(_, index) => index,
							).map((index) => (
								<span
									key={index}
									className={`size-2 sm:size-2.5 ${index < row.count ? colors[row.series] : "border border-fd-muted-foreground/40"}`}
								/>
							))}
						</span>
					</li>
				))}
			</ul>
		</Figure>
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
