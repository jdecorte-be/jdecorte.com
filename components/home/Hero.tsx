"use client";

// import Image from "next/image";
import { useState } from "react";
import HeroBackdrop from "@/components/home/HeroBackdrop";
import {
	Github,
	HackTheBox,
	Linkedin,
	Mail,
} from "@/components/social/social-icons/icons";
import siteMetadata from "@/data/siteMetadata.mjs";

const SocialTooltip = ({ label }: { label: string }) => (
	<span
		role="tooltip"
		className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded border border-[hsl(var(--border))] bg-[rgb(15,16,21)] px-2 py-1 font-mono text-[11px] lowercase tracking-wide text-[#F2F0EA]/80 opacity-0 transition-all duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
	>
		{label}
	</span>
);

const SOCIALS = [
	{
		label: "Email",
		href: `mailto:${siteMetadata.email}`,
		Icon: Mail,
		external: false,
	},
	{ label: "GitHub", href: siteMetadata.github, Icon: Github, external: true },
	{
		label: "LinkedIn",
		href: siteMetadata.linkedin,
		Icon: Linkedin,
		external: true,
	},
	{
		label: "HackTheBox",
		href: siteMetadata.hackthebox,
		Icon: HackTheBox,
		external: true,
	},
];

const Hero = ({ heroFontStyles }) => {
	// Photo is commented out below, so start "loaded" to run the intro animations.
	// When restoring the photo, set this back to useState(false) and re-enable setImageLoaded.
	const [imageLoaded /* , setImageLoaded */] = useState(true);

	return (
		<div className="relative min-h-[380px] py-14 md:min-h-[500px] md:py-20 lg:min-h-0">
			<HeroBackdrop />
			<h1
				className={`relative ${heroFontStyles} ${imageLoaded ? "fade-in-down-headline" : ""} text-5xl font-bold uppercase tracking-tighter text-[#F2F0EA]
           opacity-0 md:text-[114px] lg:leading-[114px] xl:text-[168px] xl:leading-[168px]`}
			>
				John Decorte
			</h1>
			<div className="flex">
				<p
					className={`${imageLoaded ? "fade-in-down" : ""} relative pr-20 pt-10 text-[#F2F0EA]/65 opacity-0 md:max-w-[300px] md:pt-24 xl:whitespace-pre`}
				>
					<span className="text-primary-400">{`Fullstack & Security Engineer`}</span>
					{` \ncrafting resilient, real-time \nsystems — from startups \nto scale. `}
					<span className="text-primary-400">{`Bug bounty hunter \n& CTF enthusiast.`}</span>
				</p>
				{/*
				<Image
					src="/static/images/jdecorte_fullbody-v2.avif"
					alt="John Decorte"
					width={840}
					height={1364}
					sizes="(max-width: 768px) 140px, 270px"
					placeholder="blur"
					className={`${imageLoaded ? "image-animate-on-load" : ""} absolute -bottom-10 right-0 h-auto w-[140px] opacity-0 drop-shadow-2xl md:right-48 md:top-40 md:w-[270px] xl:left-60`}
					preload
					fetchPriority="high"
					onLoad={() => setImageLoaded(true)}
					blurDataURL="data:image/webp;base64,UklGRqgAAABXRUJQVlA4WAoAAAAQAAAABwAACwAAQUxQSFcAAAAJcFvbtqKckVAyd89nSsAhogr68JQGaMOrmAoIySjAvYiImAAQhiOWBzAnvV4DeMK1BlKNcw3mOEANcVbN10tZlIOeCK+qU8ovAKfgb6r/04//buvLnxMAVlA4ICoAAACQAQCdASoIAAwABUB8JZQCdADZgLAA/ujzxRifiDrU0tgCA2xucpNcAAA=="
				/>
				*/}
			</div>
			<nav
				aria-label="Social links"
				className="absolute bottom-6 left-0 z-10 md:bottom-10 md:left-auto md:right-0"
			>
				<ul className="flex divide-x divide-[hsl(var(--border))] rounded-lg border border-[hsl(var(--border))] bg-[rgba(15,16,21,0.75)] backdrop-blur-sm">
					{SOCIALS.map(({ label, href, Icon, external }) => (
						<li key={label}>
							<a
								href={href}
								aria-label={label}
								{...(external
									? { target: "_blank", rel: "noopener noreferrer" }
									: {})}
								className="group relative flex h-10 w-10 items-center justify-center outline-none transition-colors duration-200 first:rounded-l-lg hover:bg-white/[0.04] focus-visible:bg-white/[0.06] focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-primary-400/60"
							>
								<SocialTooltip label={label} />
								<Icon className="h-[18px] w-[18px] fill-[#F2F0EA]/55 transition-all duration-200 group-hover:-translate-y-px group-hover:fill-primary-400 group-focus-visible:fill-primary-400" />
							</a>
						</li>
					))}
				</ul>
			</nav>
		</div>
	);
};

export default Hero;
