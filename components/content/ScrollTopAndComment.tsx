"use client";

import { ArrowUp, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import siteMetadata from "@/data/siteMetadata.mjs";

// Progress ring geometry (viewBox units).
const RING_RADIUS = 17;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const buttonClass =
	"relative flex h-10 w-10 items-center justify-center rounded-md text-[#F2F0EA]/60 transition-colors duration-200 hover:bg-white/[0.05] hover:text-primary-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-400/60";

const ScrollTopAndComment = () => {
	const [show, setShow] = useState(false);
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const scrollable =
				document.documentElement.scrollHeight - window.innerHeight;
			setShow(window.scrollY > 50);
			setProgress(
				scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0,
			);
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			if (frame) cancelAnimationFrame(frame);
		};
	}, []);

	const scrollBehavior = (): ScrollBehavior =>
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
			? "auto"
			: "smooth";

	const handleScrollTop = () => {
		window.scrollTo({ top: 0, behavior: scrollBehavior() });
	};
	const handleScrollToComment = () => {
		document
			.getElementById("comment")
			?.scrollIntoView({ behavior: scrollBehavior() });
	};

	return (
		<div
			aria-hidden={!show}
			className={`fixed bottom-24 right-6 z-40 hidden flex-col gap-0.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(225_15%_5%/0.7)] p-1 shadow-lg shadow-black/30 backdrop-blur-md transition-[opacity,transform] duration-300 ease-out md:flex ${
				show
					? "translate-y-0 opacity-100"
					: "pointer-events-none translate-y-2 opacity-0"
			}`}
		>
			{siteMetadata.comments?.provider && (
				<>
					<button
						type="button"
						aria-label="Scroll to comments"
						title="Comments"
						tabIndex={show ? 0 : -1}
						onClick={handleScrollToComment}
						className={buttonClass}
					>
						<MessageSquare className="h-[18px] w-[18px]" strokeWidth={1.75} />
					</button>
					<div className="mx-2 h-px bg-[hsl(var(--border))]" />
				</>
			)}
			<button
				type="button"
				aria-label="Scroll to top"
				title="Back to top"
				tabIndex={show ? 0 : -1}
				onClick={handleScrollTop}
				className={`group ${buttonClass}`}
			>
				{/* Reading-progress ring */}
				<svg
					className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
					viewBox="0 0 40 40"
					aria-hidden="true"
				>
					<circle
						cx="20"
						cy="20"
						r={RING_RADIUS}
						fill="none"
						strokeWidth="1.5"
						className="stroke-white/[0.06]"
					/>
					<circle
						cx="20"
						cy="20"
						r={RING_RADIUS}
						fill="none"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeDasharray={RING_CIRCUMFERENCE}
						strokeDashoffset={RING_CIRCUMFERENCE * (1 - progress)}
						className="stroke-primary-400/70"
					/>
				</svg>
				<ArrowUp
					className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
					strokeWidth={2}
				/>
			</button>
		</div>
	);
};

export default ScrollTopAndComment;
