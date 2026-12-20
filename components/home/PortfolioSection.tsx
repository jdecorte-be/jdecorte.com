"use client";

import { slug } from "github-slugger";
import { m } from "motion/react";
import { getImageProps } from "next/image";
import { useEffect } from "react";
import LazyMotionProvider from "@/components/core/LazyMotionProvider";
import ProjectCard, {
	PROJECT_CARD_IMAGE_SIZES,
} from "@/components/home/ProjectCard";
import {
	fadeInFromBottom,
	fadeInFromLeft,
	fadeInFromRight,
	fadeInFromTop,
	staggerContainer,
} from "@/components/home/portfolioAnimations";
import {
	Tabs,
	TabsContent,
	TabsContents,
	TabsList,
	TabsTrigger,
} from "@/components/ui/tabs";
import {
	CATEGORIES,
	type Category,
	LARGE_CARD_SIDE,
	type Project,
	projects,
} from "@/data/portfolioData";

const inView = {
	initial: "hidden",
	whileInView: "visible",
	viewport: { once: true, amount: 0.2 },
} as const;

function renderCard(project: Project, headingFont?: string) {
	return (
		<ProjectCard
			headingFont={headingFont}
			title={project.title}
			size={project.size}
			buttonText={project.buttonText}
			imgSrc={project.imgSrc}
			href={project.href}
			tags={project.tags}
		>
			{project.description}
		</ProjectCard>
	);
}

// One large card beside a column of stacked small cards; the large card's
// side alternates per category (LARGE_CARD_SIDE) to vary the rhythm.
function CategoryGrid({
	category,
	headingFont,
}: {
	category: Category;
	headingFont?: string;
}) {
	const largeLeft = LARGE_CARD_SIDE[category] === "left";
	const large = projects[category].filter((p) => p.size === "large");
	const small = projects[category].filter((p) => p.size === "small");

	const largeColumn = (
		<m.div
			className="lg:h-full"
			{...inView}
			variants={largeLeft ? fadeInFromLeft : fadeInFromRight}
		>
			{large.map((project) => (
				<div key={project.title} className="h-full">
					{renderCard(project, headingFont)}
				</div>
			))}
		</m.div>
	);

	const smallColumn = (
		<div className="flex h-full flex-col gap-6">
			{small.map((project, i) => (
				<m.div
					key={project.title}
					className="flex-1"
					{...inView}
					variants={
						i > 0
							? fadeInFromBottom
							: largeLeft
								? fadeInFromRight
								: fadeInFromLeft
					}
				>
					{renderCard(project, headingFont)}
				</m.div>
			))}
		</div>
	);

	return (
		<m.div
			className="grid grid-cols-1 gap-6 lg:grid-cols-2"
			{...inView}
			variants={staggerContainer}
		>
			{largeLeft ? largeColumn : smallColumn}
			{largeLeft ? smallColumn : largeColumn}
		</m.div>
	);
}

export default function PortfolioSection({
	headingFont,
}: {
	headingFont?: string;
}) {
	// Warm the browser cache for every category's media during idle time,
	// so switching tabs shows images instantly instead of lazy-loading them.
	useEffect(() => {
		// Skip the warm-up on metered / slow connections (it prefetches ~500KB of video)
		const connection = (
			navigator as Navigator & {
				connection?: { saveData?: boolean; effectiveType?: string };
			}
		).connection;
		if (connection?.saveData || /2g/.test(connection?.effectiveType ?? "")) {
			return;
		}

		const preloadAll = () => {
			const seen = new Set<string>();
			for (const project of Object.values(projects).flat()) {
				const src = project.imgSrc;
				if (!src || seen.has(src)) continue;
				seen.add(src);

				if (src.endsWith(".mp4") || src.endsWith(".gif")) {
					// AnimatedMedia cards: warm the poster and the video itself
					const mp4Src = src.replace(/\.gif$/, ".mp4");
					new window.Image().src = mp4Src.replace(/\.mp4$/, "-poster.avif");
					void fetch(mp4Src).catch(() => {});
				} else {
					// next/image cards: request the same optimized URL the card will use
					const { props } = getImageProps({
						alt: "",
						src,
						fill: true,
						sizes: PROJECT_CARD_IMAGE_SIZES,
					});
					const img = new window.Image();
					if (props.sizes) img.sizes = props.sizes;
					if (props.srcSet) img.srcset = props.srcSet;
					img.src = props.src;
				}
			}
		};

		if (typeof window.requestIdleCallback === "function") {
			const id = window.requestIdleCallback(preloadAll, { timeout: 3000 });
			return () => window.cancelIdleCallback(id);
		}
		const timeoutId = window.setTimeout(preloadAll, 1500);
		return () => window.clearTimeout(timeoutId);
	}, []);

	return (
		<LazyMotionProvider>
			<div className="pt-24">
				<div className="mx-auto max-w-7xl">
					<Tabs defaultValue={slug(CATEGORIES[0])} className="w-full">
						<m.div
							className="mb-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
							initial="hidden"
							whileInView="visible"
							viewport={{ once: true, amount: 0.2 }}
							variants={fadeInFromTop}
						>
							<div className="max-w-2xl">
								<p className="mb-4 font-mono text-xs lowercase tracking-wide text-primary-400">
									<span className="text-[#F2F0EA]/35">$ ls</span> ~/projects
								</p>
								<h2
									className={`${headingFont ?? ""} mb-5 text-5xl font-bold uppercase leading-none tracking-tighter text-[#F2F0EA] md:text-7xl`}
								>
									Things I've built
								</h2>
								<p className="text-base leading-relaxed text-[#F2F0EA]/55 md:text-lg">
									From shells and web servers written from scratch to packers,
									exploits, and data center networks. Most projects come with a
									writeup explaining how they work under the hood.
								</p>
							</div>

							{/* Category Tabs */}
							<TabsList className="h-auto shrink-0 flex-wrap gap-0.5 self-start p-1 lg:self-auto">
								{CATEGORIES.map((category) => (
									<TabsTrigger
										key={category}
										value={slug(category)}
										className="px-3 py-1.5 text-xs sm:px-5 sm:py-2 sm:text-sm"
									>
										{category}
									</TabsTrigger>
								))}
							</TabsList>
						</m.div>

						<TabsContents>
							{CATEGORIES.map((category) => (
								<TabsContent key={category} value={slug(category)}>
									<CategoryGrid category={category} headingFont={headingFont} />
								</TabsContent>
							))}
						</TabsContents>
					</Tabs>
				</div>
			</div>
		</LazyMotionProvider>
	);
}
