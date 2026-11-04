"use client";

import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { getTagColor } from "@/components/content/Tag";
import AnimatedMedia from "@/components/core/AnimatedMedia";

// Shared with the tab preloader so warmed URLs match what next/image requests
export const PROJECT_CARD_IMAGE_SIZES =
	"(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

// Derive the link type badge from where the card links to
function getLinkInfo(href: string) {
	const isExternal = /^https?:\/\//.test(href);
	if (!isExternal) {
		return {
			isExternal,
			label: href.startsWith("/writeups") ? "Writeup" : "Details",
		};
	}
	return {
		isExternal,
		label: href.includes("github.com") ? "Source" : "Live demo",
	};
}

interface Props {
	title: string;
	imgSrc?: string;
	href: string;
	children?: ReactNode;
	buttonText?: string;
	tags?: string[];
	size?: "large" | "small";
	headingFont?: string;
}

const ProjectCard = ({
	title,
	imgSrc,
	href,
	children,
	buttonText,
	tags = [],
	size = "small",
	headingFont = "",
}: Props) => {
	const isLarge = size === "large";
	const isGif = imgSrc?.endsWith(".gif") || imgSrc?.endsWith(".mp4");
	const [isImageLoaded, setIsImageLoaded] = useState(false);
	const { isExternal, label } = getLinkInfo(href);
	const badgeLabel = buttonText || label;

	return (
		<Link
			href={href}
			className="group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-400/60"
			{...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
		>
			<article className="relative flex h-full flex-col overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-white/[0.015] p-1.5 transition-colors duration-300 group-hover:border-primary-400/50 group-hover:bg-white/[0.025]">
				{/* Media — framed inside the card */}
				<div
					className={`relative w-full shrink-0 overflow-hidden rounded-md border border-white/[0.06] ${
						isLarge ? "h-64 md:h-[400px]" : "h-48 lg:h-52"
					}`}
				>
					{imgSrc ? (
						<>
							{/* Loading skeleton — the media fades in over it once loaded */}
							<div className="absolute inset-0 animate-pulse bg-white/[0.04]" />
							{isGif ? (
								<AnimatedMedia
									src={imgSrc}
									alt={title}
									className="relative h-full w-full object-cover object-center saturate-[0.85] transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.04] group-hover:saturate-100"
								/>
							) : (
								<Image
									alt={title}
									src={imgSrc}
									fill
									sizes={PROJECT_CARD_IMAGE_SIZES}
									// Large cards are the LCP element of each tab; don't lazy-load them.
									loading={isLarge ? "eager" : undefined}
									onLoad={() => setIsImageLoaded(true)}
									className={`object-cover object-center saturate-[0.85] transition-[transform,opacity,filter] duration-700 ease-out group-hover:scale-[1.04] group-hover:saturate-100 ${isImageLoaded ? "opacity-100" : "opacity-0"}`}
								/>
							)}
						</>
					) : (
						<div className="flex h-full w-full items-center justify-center bg-white/[0.03]">
							<svg
								className="h-16 w-16 text-[#F2F0EA]/15"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								aria-hidden="true"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={1}
									d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
								/>
							</svg>
						</div>
					)}

					{/* Bottom shade so the overlaid badges stay readable on any image */}
					<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

					{/* Overlay: link type */}
					<div className="absolute inset-x-3 top-3 flex items-start justify-end">
						<span className="flex items-center gap-1.5 rounded border border-white/10 bg-[rgba(15,16,21,0.75)] px-1.5 py-0.5 font-mono text-[11px] lowercase tracking-wide text-[#F2F0EA]/70 backdrop-blur-sm transition-colors group-hover:border-primary-400/50 group-hover:text-primary-400">
							{badgeLabel}
							{isExternal && (
								<span className="sr-only"> (opens in a new tab)</span>
							)}
						</span>
					</div>
				</div>

				{/* Content */}
				<div
					className={`flex flex-1 flex-col gap-3 px-3 pb-3 pt-4 ${isLarge ? "md:px-5 md:pb-5 md:pt-5" : ""}`}
				>
					<div className="flex items-start justify-between gap-4">
						<h3
							className={`${headingFont} ${
								isLarge ? "text-3xl md:text-4xl" : "text-2xl"
							} font-bold uppercase leading-none tracking-tight text-[#F2F0EA] transition-colors group-hover:text-primary-400`}
						>
							{title}
						</h3>
						{/* Arrow: diagonal for external links, slides right for internal ones */}
						<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[hsl(var(--border))] text-[#F2F0EA]/50 transition-colors duration-300 group-hover:border-primary-400/60 group-hover:text-primary-400">
							<svg
								className={`h-3.5 w-3.5 transition-transform duration-300 ${
									isExternal
										? "-rotate-45 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
										: "group-hover:translate-x-0.5"
								}`}
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								aria-hidden="true"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M17 8l4 4m0 0l-4 4m4-4H3"
								/>
							</svg>
						</span>
					</div>

					<p
						className={`whitespace-pre-wrap text-sm leading-relaxed text-[#F2F0EA]/55 ${
							isLarge ? "md:text-base" : "line-clamp-3"
						}`}
					>
						{children}
					</p>

					{tags.length > 0 && (
						<ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
							{tags.map((tag) => {
								const color = getTagColor(tag);
								return (
									<li
										key={tag}
										className={`rounded-sm border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider ${color.border} ${color.text}`}
									>
										{tag.split(" ").join("-")}
									</li>
								);
							})}
						</ul>
					)}
				</div>
			</article>
		</Link>
	);
};

export default ProjectCard;
