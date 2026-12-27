export interface Bar {
	/** What was measured, shown in front of the bar */
	label: string;
	value: number;
	/** The series the bar belongs to, by its position in `series` */
	series: number;
	/** What else to say about the bar when hovering or focusing it */
	detail?: string;
}

export interface BarGroup {
	title: string;
	bars: Bar[];
}

interface BarChartProps {
	title: string;
	unit: string;
	series: string[];
	groups: BarGroup[];
}

const colors = [
	"bg-[#257de0] dark:bg-[#338ced]",
	"bg-[#f47230] dark:bg-[#e76624]",
	"bg-[#00b894] dark:bg-[#00a888]",
];

/**
 * Horizontal bars that share one scale starting at zero. Shorter is not assumed to be better, so say it in the title.
 */
export function BarChart({ title, unit, series, groups }: BarChartProps) {
	const max = Math.max(
		...groups.flatMap((group) => group.bars.map((bar) => bar.value)),
	);
	return (
		<figure className="not-prose my-6 border bg-fd-card p-4 text-fd-card-foreground">
			<figcaption className="font-medium text-sm">{title}</figcaption>
			{series.length > 1 && (
				<ul className="mt-2 flex flex-wrap gap-4 text-fd-muted-foreground text-xs">
					{series.map((name, index) => (
						<li key={name} className="flex items-center gap-2">
							<span className={`size-2.5 ${colors[index]}`} />
							{name}
						</li>
					))}
				</ul>
			)}
			{groups.map((group) => (
				<div key={group.title} className="mt-4">
					<div className="mb-1 text-sm">{group.title}</div>
					<ul>
						{group.bars.map((bar) => (
							<li
								key={bar.label}
								className="group relative grid grid-cols-[8rem_1fr] items-center gap-3 py-1 text-xs sm:grid-cols-[13rem_1fr]"
							>
								<span className="text-fd-muted-foreground">{bar.label}</span>
								<span className="flex items-center gap-2 pr-16">
									<span
										className={`h-3.5 min-w-0.5 shrink-0 ${colors[bar.series]}`}
										style={{ width: `${(bar.value / max) * 100}%` }}
									/>
									<span className="whitespace-nowrap tabular-nums">
										{bar.value} {unit}
									</span>
								</span>
								{bar.detail && (
									<span
										role="tooltip"
										className="pointer-events-none absolute top-full right-0 z-10 hidden border bg-fd-popover px-2 py-1 text-fd-popover-foreground shadow-md group-hover:block"
									>
										{bar.detail}
									</span>
								)}
							</li>
						))}
					</ul>
				</div>
			))}
		</figure>
	);
}
