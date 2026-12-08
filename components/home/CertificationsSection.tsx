"use client";

import { m } from "motion/react";
import LazyMotionProvider from "@/components/core/LazyMotionProvider";
import Link from "@/components/core/Link";
import {
	fadeInFromBottom,
	fadeInFromTop,
	staggerContainer,
} from "@/components/home/portfolioAnimations";
import { type Certification, certifications } from "@/data/certificationsData";

const inView = {
	initial: "hidden",
	whileInView: "visible",
	viewport: { once: true, amount: 0.3 },
} as const;

function Badge({ cert }: { cert: Certification }) {
	return (
		<Link
			href={cert.href}
			aria-label={`${cert.title} — verify on Credly`}
			className="group relative flex flex-col items-center gap-3 rounded-xl p-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-400/60"
		>
			{/* Soft halo in the badge's own color, revealed on hover/focus */}
			<span
				aria-hidden="true"
				className="pointer-events-none absolute left-1/2 top-[42%] h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-50 group-focus-visible:opacity-50"
				style={{ backgroundColor: cert.glow }}
			/>
			{/* biome-ignore lint/performance/noImgElement: small static badge, next/image not needed */}
			<img
				src={cert.badge}
				alt={cert.title}
				title={cert.title}
				width={176}
				height={176}
				loading="lazy"
				decoding="async"
				className="relative h-[5.5rem] w-[5.5rem] select-none object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:transform-none sm:h-36 sm:w-36 lg:h-44 lg:w-44"
			/>
			<span className="relative font-mono text-[11px] lowercase tracking-wide text-[#F2F0EA]/0 transition-colors duration-300 group-hover:text-primary-400 group-focus-visible:text-primary-400">
				verify &#8599;
			</span>
		</Link>
	);
}

export default function CertificationsSection({
	headingFont,
}: {
	headingFont?: string;
}) {
	return (
		<LazyMotionProvider>
			<section className="mx-auto max-w-7xl pt-24">
				<div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
					<m.div className="max-w-md" {...inView} variants={fadeInFromTop}>
						<p className="mb-4 font-mono text-xs lowercase tracking-wide text-primary-400">
							<span className="text-[#F2F0EA]/35">$ ls</span> ~/certifications
						</p>
						<h2
							className={`${headingFont ?? ""} mb-5 text-5xl font-bold uppercase leading-none tracking-tighter text-[#F2F0EA] md:text-7xl`}
						>
							Certified
						</h2>
						<p className="text-base leading-relaxed text-[#F2F0EA]/55 md:text-lg">
							Cloud and network architecture, verified. Each badge links to its
							Credly credential.
						</p>
					</m.div>

					<m.ul
						className="grid grid-cols-3 justify-items-center gap-2 sm:gap-6 lg:flex lg:gap-8"
						{...inView}
						variants={staggerContainer}
					>
						{certifications.map((cert) => (
							<m.li key={cert.href} variants={fadeInFromBottom}>
								<Badge cert={cert} />
							</m.li>
						))}
					</m.ul>
				</div>
			</section>
		</LazyMotionProvider>
	);
}
