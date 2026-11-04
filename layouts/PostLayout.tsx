import type { Authors, Writeups } from "contentlayer/generated";
import { Antonio } from "next/font/google";
import type { CoreContent } from "pliny/utils/contentlayer.js";
import type { ReactNode } from "react";
import ViewCounter from "@/components/analytics/ViewCounter";
import Comments from "@/components/content/LazyComments";
import ScrollTopAndComment from "@/components/content/ScrollTopAndComment";
import Tag from "@/components/content/Tag";
import Image from "@/components/core/Image";
import Link from "@/components/core/Link";
import siteMetadata from "@/data/siteMetadata.mjs";

const antonio = Antonio({ subsets: ["latin"] });

const editUrl = (path: string) =>
	`${siteMetadata.siteRepo}/blob/main/data/${path}`;
const discussUrl = (path: string) =>
	`https://bsky.app/search?q=${encodeURIComponent(`${siteMetadata.siteUrl}/${path}`)}`;

const postDateTemplate: Intl.DateTimeFormatOptions = {
	year: "numeric",
	month: "short",
	day: "numeric",
};

interface LayoutProps {
	content: CoreContent<Writeups>;
	authorDetails: CoreContent<Authors>[];
	next?: { path: string; title: string };
	prev?: { path: string; title: string };
	children: ReactNode;
}

function NavCard({
	href,
	label,
	title,
	align,
}: {
	href: string;
	label: string;
	title: string;
	align: "left" | "right";
}) {
	return (
		<Link
			href={href}
			className={`group flex flex-col gap-2 rounded-lg border border-[hsl(var(--border))] p-5 transition-colors hover:border-primary-400/50 hover:bg-white/[0.02] ${
				align === "right" ? "sm:items-end sm:text-right" : ""
			}`}
		>
			<span className="font-mono text-xs lowercase tracking-wide text-[#F2F0EA]/40">
				{label}
			</span>
			<span className="font-semibold leading-snug text-[#F2F0EA] transition-colors group-hover:text-primary-400">
				{title}
			</span>
		</Link>
	);
}

export default function PostLayout({
	content,
	authorDetails,
	next,
	prev,
	children,
}: Readonly<LayoutProps>) {
	const {
		filePath,
		path,
		slug,
		date,
		title,
		summary,
		tags,
		draft,
		readingTime,
	} = content;
	const basePath = path.split("/")[0];

	return (
		<div className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 xl:px-0">
			<ScrollTopAndComment />
			<article>
				{/* Header */}
				<header className="mx-auto max-w-3xl pb-10 pt-10 md:pt-16">
					<Link
						href={`/${basePath}`}
						className="font-mono text-xs lowercase tracking-wide text-[#F2F0EA]/40 transition-colors hover:text-primary-400"
					>
						&larr; cd ../{basePath}
					</Link>

					<h1
						className={`${antonio.className} mt-6 text-4xl font-bold uppercase leading-[0.95] tracking-tight text-[#F2F0EA] sm:text-5xl md:text-6xl`}
					>
						{title}
					</h1>

					{summary && (
						<p className="mt-5 text-base leading-relaxed text-[#F2F0EA]/55 md:text-lg">
							{summary}
						</p>
					)}

					<div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-[hsl(var(--border))] py-4">
						{authorDetails.map((author) => (
							<div key={author.name} className="flex items-center gap-2.5">
								{author.avatar && (
									<Image
										src={author.avatar}
										width={64}
										height={64}
										alt=""
										className="h-7 w-7 rounded-full object-cover"
										priority
									/>
								)}
								<span className="text-sm font-medium text-[#F2F0EA]">
									{author.name}
								</span>
							</div>
						))}
						<dl className="flex flex-wrap items-center gap-x-3 font-mono text-xs text-[#F2F0EA]/45">
							<dt className="sr-only">Published on</dt>
							<dd>
								<time dateTime={date}>
									{new Date(date).toLocaleDateString(
										siteMetadata.locale,
										postDateTemplate,
									)}
								</time>
							</dd>
							{readingTime?.text && (
								<>
									<dt className="sr-only">Reading time</dt>
									<dd className="before:mr-3 before:content-['/']">
										{readingTime.text}
									</dd>
								</>
							)}
							<dd className="before:mr-3 before:content-['/']">
								<ViewCounter path={path} />
							</dd>
						</dl>
						{draft && (
							<span className="rounded-sm border border-red-400/50 px-2 py-0.5 font-mono text-xs text-red-400">
								draft
							</span>
						)}
					</div>

					{tags && tags.length > 0 && (
						<div className="mt-4 flex flex-wrap">
							{tags.map((tag, i) => (
								<Tag key={tag} text={tag} index={i} />
							))}
						</div>
					)}
				</header>

				<div className="prose article-content mx-auto min-w-0 max-w-3xl pb-12 dark:prose-invert">
					{children}
				</div>

				{/* Footer */}
				<footer className="mx-auto max-w-3xl space-y-8 border-t border-[hsl(var(--border))] pb-16 pt-8">
					<div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs lowercase tracking-wide text-[#F2F0EA]/45">
						<Link
							href={discussUrl(path)}
							rel="nofollow"
							className="transition-colors hover:text-primary-400"
						>
							discuss on bluesky &rarr;
						</Link>
						<Link
							href={editUrl(filePath)}
							className="transition-colors hover:text-primary-400"
						>
							view on github &rarr;
						</Link>
					</div>

					{(prev?.path || next?.path) && (
						<nav className="grid gap-4 sm:grid-cols-2">
							{prev?.path ? (
								<NavCard
									href={`/${prev.path}`}
									label="← previous"
									title={prev.title}
									align="left"
								/>
							) : (
								<div className="hidden sm:block" />
							)}
							{next?.path && (
								<NavCard
									href={`/${next.path}`}
									label="next →"
									title={next.title}
									align="right"
								/>
							)}
						</nav>
					)}

					{siteMetadata.comments && (
						<div className="text-center text-[#F2F0EA]/70" id="comment">
							<Comments slug={slug} />
						</div>
					)}
				</footer>
			</article>
		</div>
	);
}
