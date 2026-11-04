"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import siteMetadata from "@/data/siteMetadata.mjs";
import { MAX_AUTHOR_LENGTH, MAX_BODY_LENGTH } from "@/lib/commentLimits";
import { renderCommentMarkdown } from "@/lib/commentMarkdown";

type Comment = {
	id: string;
	author: string;
	body: string;
	createdAt: string;
	parentId: string | null;
};

type CommentNode = Comment & { replies: CommentNode[] };

const MAX_REPLY_DEPTH = 4;
const AUTHOR_STORAGE_KEY = "comment-author";

const AVATAR_COLORS = [
	"bg-rose-500",
	"bg-orange-500",
	"bg-amber-500",
	"bg-lime-600",
	"bg-emerald-500",
	"bg-teal-500",
	"bg-cyan-500",
	"bg-blue-500",
	"bg-indigo-500",
	"bg-violet-500",
	"bg-fuchsia-500",
	"bg-pink-500",
];

const inputClasses =
	"block w-full border-0 bg-transparent px-4 text-sm text-[#F2F0EA] placeholder-[#F2F0EA]/30 focus:outline-none focus:ring-0";

function formatDate(date: string) {
	return new Date(date).toLocaleDateString(siteMetadata.locale, {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
}

function timeAgo(date: string) {
	const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
	if (seconds < 60) return "just now";
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.floor(hours / 24);
	if (days < 7) return `${days}d ago`;
	return formatDate(date);
}

function colorForName(name: string) {
	let hash = 0;
	for (let i = 0; i < name.length; i++) {
		hash = (hash * 31 + name.charCodeAt(i)) | 0;
	}
	return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initialsForName(name: string) {
	const initials = name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join("");
	return initials || "?";
}

function buildTree(comments: Comment[]): CommentNode[] {
	const nodes = new Map<string, CommentNode>();
	for (const comment of comments) {
		nodes.set(comment.id, { ...comment, replies: [] });
	}
	const roots: CommentNode[] = [];
	for (const comment of comments) {
		const node = nodes.get(comment.id);
		if (!node) continue;
		const parent = comment.parentId ? nodes.get(comment.parentId) : undefined;
		if (parent) {
			parent.replies.push(node);
		} else {
			roots.push(node);
		}
	}
	return roots;
}

function Avatar({ name }: { name: string }) {
	return (
		<span
			aria-hidden="true"
			className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white/90 ${colorForName(name)}`}
		>
			{initialsForName(name)}
		</span>
	);
}

function CommentsSkeleton() {
	return (
		<ul className="space-y-4" aria-hidden="true">
			{[0, 1, 2].map((i) => (
				<li key={i} className="flex animate-pulse gap-3 py-4">
					<div className="h-8 w-8 shrink-0 rounded-full bg-white/[0.06]" />
					<div className="flex-1 space-y-2 py-1">
						<div className="h-3 w-24 rounded bg-white/[0.06]" />
						<div className="h-3 w-full rounded bg-white/[0.06]" />
						<div className="h-3 w-2/3 rounded bg-white/[0.06]" />
					</div>
				</li>
			))}
		</ul>
	);
}

function CommentForm({
	slug,
	parentId = null,
	onPosted,
	onCancel,
	autoFocus,
}: {
	slug: string;
	parentId?: string | null;
	onPosted: (comment: Comment) => void;
	onCancel?: () => void;
	autoFocus?: boolean;
}) {
	const [author, setAuthor] = useState("");
	const [body, setBody] = useState("");
	const [website, setWebsite] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const saved = window.localStorage.getItem(AUTHOR_STORAGE_KEY);
		if (saved) setAuthor(saved);
	}, []);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (submitting) return;
		setSubmitting(true);
		setError(null);
		try {
			const res = await fetch("/api/comments", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ slug, author, body, parentId, website }),
			});
			const data = await res.json();
			if (!res.ok) {
				setError(data.error ?? "Failed to post comment.");
				return;
			}
			window.localStorage.setItem(AUTHOR_STORAGE_KEY, author);
			onPosted(data.comment);
			setBody("");
			window.umami?.track(parentId ? "Reply posted" : "Comment posted", {
				slug,
			});
			onCancel?.();
		} catch {
			setError("Failed to post comment.");
		} finally {
			setSubmitting(false);
		}
	};

	const remaining = MAX_BODY_LENGTH - body.length;

	return (
		<form onSubmit={handleSubmit} className="relative">
			<div className="overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-white/[0.015] transition-colors focus-within:border-primary-400/60">
				<input
					type="text"
					value={author}
					onChange={(e) => setAuthor(e.target.value)}
					placeholder="Your name"
					aria-label="Your name"
					maxLength={MAX_AUTHOR_LENGTH}
					required
					// biome-ignore lint/a11y/noAutofocus: only set when the user just clicked "Reply", an explicit action that warrants moving focus to the new form
					autoFocus={autoFocus}
					className={`${inputClasses} border-b border-[hsl(var(--border))] py-3`}
				/>
				<textarea
					value={body}
					onChange={(e) => setBody(e.target.value)}
					placeholder={parentId ? "Write a reply…" : "Write a comment…"}
					aria-label="Comment"
					maxLength={MAX_BODY_LENGTH}
					required
					rows={parentId ? 3 : 4}
					className={`${inputClasses} resize-y py-3`}
				/>
				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-[hsl(var(--border))] px-4 py-2.5">
					<span className="font-mono text-[11px] text-[#F2F0EA]/35">
						**bold** *italic* `code` [link](url)
					</span>
					<div className="flex items-center gap-3">
						<span
							className={`font-mono text-[11px] ${remaining < 100 ? "text-red-400" : "text-[#F2F0EA]/35"}`}
						>
							{remaining}
						</span>
						{onCancel && (
							<button
								type="button"
								onClick={onCancel}
								className="font-mono text-xs lowercase text-[#F2F0EA]/50 transition-colors hover:text-[#F2F0EA]"
							>
								cancel
							</button>
						)}
						<button
							type="submit"
							disabled={submitting}
							className="rounded-md border border-primary-400/50 px-3 py-1 font-mono text-xs lowercase text-primary-400 transition-colors hover:border-primary-400 hover:bg-primary-400/10 disabled:cursor-not-allowed disabled:opacity-50"
						>
							{submitting ? "posting…" : parentId ? "reply →" : "post →"}
						</button>
					</div>
				</div>
			</div>

			{/* Honeypot: hidden from real users, often filled in by bots. */}
			<input
				type="text"
				name="website"
				value={website}
				onChange={(e) => setWebsite(e.target.value)}
				tabIndex={-1}
				autoComplete="off"
				aria-hidden="true"
				className="absolute left-[-9999px] top-0 h-px w-px overflow-hidden opacity-0"
			/>

			{error && (
				<p className="mt-2 text-sm text-red-400" role="alert">
					{error}
				</p>
			)}
		</form>
	);
}

function CommentItem({
	node,
	slug,
	depth,
	onPosted,
}: {
	node: CommentNode;
	slug: string;
	depth: number;
	onPosted: (comment: Comment) => void;
}) {
	const [replying, setReplying] = useState(false);

	return (
		<li>
			<div className="flex gap-3 py-4">
				<Avatar name={node.author} />
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-baseline gap-x-2">
						<span className="text-sm font-semibold text-[#F2F0EA]">
							{node.author}
						</span>
						<span
							className="font-mono text-[11px] text-[#F2F0EA]/35"
							title={formatDate(node.createdAt)}
						>
							{timeAgo(node.createdAt)}
						</span>
					</div>
					<div
						className="prose prose-sm prose-invert mt-1 max-w-none break-words text-[#F2F0EA]/75 [&_a]:text-primary-400 [&_a]:underline [&_code]:rounded [&_code]:bg-white/[0.06] [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.85em] [&_p]:my-1"
						// biome-ignore lint/security/noDangerouslySetInnerHtml: renderCommentMarkdown HTML-escapes input before introducing any markup
						dangerouslySetInnerHTML={{
							__html: renderCommentMarkdown(node.body),
						}}
					/>
					{depth < MAX_REPLY_DEPTH && (
						<button
							type="button"
							onClick={() => setReplying((v) => !v)}
							className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] lowercase text-[#F2F0EA]/40 transition-colors hover:text-primary-400"
						>
							<svg
								aria-hidden="true"
								viewBox="0 0 20 20"
								fill="none"
								stroke="currentColor"
								strokeWidth={1.75}
								className="h-3.5 w-3.5"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="M9 4 4 9l5 5M4 9h7a5 5 0 0 1 5 5v2"
								/>
							</svg>
							{replying ? "Cancel" : "Reply"}
						</button>
					)}
					{replying && (
						<div className="mt-3">
							<CommentForm
								slug={slug}
								parentId={node.id}
								autoFocus
								onPosted={(comment) => {
									onPosted(comment);
									setReplying(false);
								}}
								onCancel={() => setReplying(false)}
							/>
						</div>
					)}
				</div>
			</div>
			{node.replies.length > 0 && (
				<ul className="ml-4 border-l border-[hsl(var(--border))] pl-4">
					{node.replies.map((reply) => (
						<CommentItem
							key={reply.id}
							node={reply}
							slug={slug}
							depth={depth + 1}
							onPosted={onPosted}
						/>
					))}
				</ul>
			)}
		</li>
	);
}

export default function Comments({ slug }: { slug: string }) {
	const [comments, setComments] = useState<Comment[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		fetch(`/api/comments?slug=${encodeURIComponent(slug)}`)
			.then((res) => (res.ok ? res.json() : Promise.reject()))
			.then((data) => {
				if (!cancelled) setComments(data.comments);
			})
			.catch(() => {
				if (!cancelled) setError("Could not load comments.");
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [slug]);

	const tree = useMemo(() => buildTree(comments), [comments]);

	const handlePosted = (comment: Comment) => {
		setComments((prev) => [...prev, comment]);
	};

	if (!siteMetadata.comments) return null;

	return (
		<div className="text-left" id="comments-container">
			<div className="mb-4 flex items-baseline gap-3">
				<h2 className="text-lg font-semibold text-[#F2F0EA]">Comments</h2>
				{!loading && !error && (
					<span className="font-mono text-xs text-[#F2F0EA]/40">
						{comments.length}
					</span>
				)}
			</div>

			{loading ? (
				<CommentsSkeleton />
			) : error ? (
				<p className="pb-4 font-mono text-xs text-red-400/80" role="alert">
					{error}
				</p>
			) : tree.length === 0 ? (
				<p className="pb-4 text-sm text-[#F2F0EA]/45">
					No comments yet. Be the first to write one.
				</p>
			) : (
				<ul className="mb-6 divide-y divide-[hsl(var(--border))]">
					{tree.map((node) => (
						<CommentItem
							key={node.id}
							node={node}
							slug={slug}
							depth={0}
							onPosted={handlePosted}
						/>
					))}
				</ul>
			)}

			<CommentForm slug={slug} onPosted={handlePosted} />
		</div>
	);
}
