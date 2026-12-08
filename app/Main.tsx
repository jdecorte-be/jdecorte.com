import { formatDate } from "pliny/utils/formatDate.js";
import Tag from "@/components/content/Tag";
import Link from "@/components/core/Link";
import CertificationsSection from "@/components/home/CertificationsSection";
import GithubContributions from "@/components/home/GithubContributions";
import Hero from "@/components/home/Hero";
import PortfolioSection from "@/components/home/PortfolioSection";
import siteMetadata from "@/data/siteMetadata.mjs";

const MAX_DISPLAY = 3;

export default function Home({ posts, heroFontStyles, contributions }) {
	return (
		<>
			<div className="relative">
				<Hero heroFontStyles={heroFontStyles} />

				<PortfolioSection headingFont={heroFontStyles} />

				<CertificationsSection headingFont={heroFontStyles} />

				<div className="pt-20">
					<div className="space-y-2 pb-8 pt-6 text-center md:space-y-5">
						<h2 className="text-2xl font-extrabold leading-8 tracking-tight text-gray-900 dark:text-gray-100 sm:text-3xl sm:leading-9 md:text-3xl md:leading-10">
							My Open Source Journey
						</h2>
						<p className="text-base leading-6 text-gray-500 dark:text-gray-400">
							Each green square represents a day of contribution, a step towards
							better software for everyone.
						</p>
					</div>
					<div className="flex justify-center">
						<GithubContributions data={contributions} />
					</div>
				</div>

				<section className="mx-auto max-w-7xl pt-24">
					<div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
						<div>
							<p className="mb-4 font-mono text-xs lowercase tracking-wide text-primary-400">
								<span className="text-[#F2F0EA]/35">$ ls</span> ~/writeups
							</p>
							<h2
								className={`${heroFontStyles ?? ""} text-5xl font-bold uppercase leading-none tracking-tighter text-[#F2F0EA] md:text-7xl`}
							>
								Latest write ups
							</h2>
						</div>
						{posts.length > MAX_DISPLAY && (
							<Link
								href="/writeups"
								className="font-mono text-sm text-[#F2F0EA]/55 transition-colors hover:text-primary-400"
								aria-label="All posts"
							>
								all posts &rarr;
							</Link>
						)}
					</div>

					<ul className="divide-y divide-[hsl(var(--border))] border-y border-[hsl(var(--border))]">
						{!posts.length && (
							<li className="py-8 text-[#F2F0EA]/55">No posts found.</li>
						)}
						{posts.slice(0, MAX_DISPLAY).map((post) => {
							const { slug, date, title, summary, tags, images } = post;
							const coverImage =
								images && images.length > 0 ? images[0] : undefined;
							return (
								<li key={slug}>
									<article className="group relative grid gap-4 py-8 sm:grid-cols-[8rem_1fr_auto] sm:gap-8">
										<time
											dateTime={date}
											className="pt-1 font-mono text-xs uppercase tracking-wide text-[#F2F0EA]/40"
										>
											{formatDate(date, siteMetadata.locale)}
										</time>

										<div className="min-w-0 space-y-3">
											<h3 className="text-xl font-bold leading-snug tracking-tight text-[#F2F0EA] transition-colors group-hover:text-primary-400 md:text-2xl">
												<Link
													href={`/writeups/${slug}`}
													className="after:absolute after:inset-0"
												>
													{title}
												</Link>
											</h3>
											{summary && (
												<p className="line-clamp-2 text-sm leading-relaxed text-[#F2F0EA]/55 md:text-base">
													{summary}
												</p>
											)}
											{tags.length > 0 && (
												<div className="relative z-10 flex flex-wrap">
													{tags.map((tag, i) => (
														<Tag key={tag} text={tag} index={i} />
													))}
												</div>
											)}
										</div>

										{coverImage && (
											<Link
												href={`/writeups/${slug}`}
												aria-hidden="true"
												tabIndex={-1}
												className="relative z-10 hidden aspect-video w-48 shrink-0 origin-right self-start overflow-hidden rounded-md border border-white/[0.06] transition-[transform,box-shadow] duration-300 ease-out hover:z-20 hover:scale-150 hover:shadow-2xl hover:shadow-black/60 sm:block"
											>
												{/* biome-ignore lint/performance/noImgElement: fixed-aspect decorative thumbnail, next/image domain config not needed */}
												<img
													src={coverImage}
													alt=""
													loading="lazy"
													decoding="async"
													className="h-full w-full select-none object-cover saturate-[0.85] transition-[filter] duration-300 group-hover:saturate-100"
												/>
											</Link>
										)}
									</article>
								</li>
							);
						})}
					</ul>
				</section>
			</div>
		</>
	);
}
