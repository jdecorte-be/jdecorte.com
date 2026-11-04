"use client";

import { useInView } from "motion/react";
import {
	type CSSProperties,
	cloneElement,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { ActivityCalendar } from "react-activity-calendar";

export interface ContributionDay {
	date: string;
	count: number;
	level: 0 | 1 | 2 | 3 | 4;
}

const DAY_MS = 24 * 60 * 60 * 1000;
// Delay step between diagonals of the wave (week + weekday), in ms
const WAVE_STEP_MS = 12;

const GithubContributions = ({ data }: { data: ContributionDay[] }) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const isInView = useInView(containerRef, { once: true, amount: 0.3 });
	// Tracks visibility continuously so the idle shimmer only runs on screen
	const isOnScreen = useInView(containerRef, { amount: 0.1 });
	// Only hide the squares once JS is running, so they stay visible without it
	const [isArmed, setIsArmed] = useState(false);
	const [displayCount, setDisplayCount] = useState(0);

	useEffect(() => setIsArmed(true), []);

	const { total, year, firstDayMs } = useMemo(() => {
		const first = data[0] ? new Date(data[0].date) : new Date();
		// Align to the Sunday that starts the calendar's first column
		const firstSunday = first.getTime() - first.getUTCDay() * DAY_MS;
		return {
			total: data.reduce((sum, day) => sum + day.count, 0),
			year: data.at(-1)?.date.slice(0, 4) ?? "",
			firstDayMs: firstSunday,
		};
	}, [data]);

	// Count the total up while the squares fill in
	useEffect(() => {
		if (!isInView) return;
		// Plain rAF tween (ease-out cubic) — avoids pulling in motion's animate() engine
		const DURATION_MS = 1600;
		const start = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const t = Math.min((now - start) / DURATION_MS, 1);
			setDisplayCount(Math.round(total * (1 - (1 - t) ** 3)));
			if (t < 1) frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	}, [isInView, total]);

	if (!data.length) {
		return (
			<div className="py-8 text-center text-gray-500 dark:text-gray-400">
				Failed to load GitHub contributions
			</div>
		);
	}

	const stateClass = isInView
		? `is-visible${isOnScreen ? " is-live" : ""}`
		: isArmed
			? "is-armed"
			: "";

	return (
		<div
			ref={containerRef}
			className={`contrib-calendar flex w-full justify-center overflow-x-auto ${stateClass}`}
		>
			<ActivityCalendar
				data={data}
				theme={{
					light: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
					dark: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
				}}
				// The site forces dark mode (see app/theme-providers.tsx); resolving the
				// theme client-side here would cause an SSR hydration mismatch.
				colorScheme="dark"
				blockSize={12}
				blockMargin={4}
				fontSize={14}
				labels={{
					totalCount: `${(isArmed ? displayCount : total).toLocaleString("en-US")} contributions in ${year}`,
				}}
				renderBlock={(block, activity) => {
					const date = new Date(activity.date);
					const week = Math.floor((date.getTime() - firstDayMs) / (7 * DAY_MS));
					const delay = (week + date.getUTCDay()) * WAVE_STEP_MS;
					return cloneElement(block, {
						className: `contrib-block contrib-level-${activity.level}`,
						style: {
							...block.props.style,
							"--contrib-delay": `${delay}ms`,
						} as CSSProperties,
					});
				}}
			/>
		</div>
	);
};

export default GithubContributions;
