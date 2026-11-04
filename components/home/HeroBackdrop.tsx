"use client";

import { useEffect, useRef } from "react";

// Decorative drifting word field behind the hero (inspired by cloudflare.com/domains).
// Words are drawn once to a canvas; moving the mouse leaves a short-lived trail
// that lights up individual characters in the accent colour.

const WORDS = [
	"typescript",
	"react",
	"next.js",
	"node",
	"bun",
	"go",
	"rust",
	"c",
	"python",
	"postgres",
	"mongodb",
	"redis",
	"docker",
	"k8s",
	"aws",
	"nginx",
	"websocket",
	"graphql",
	"tailwind",
	"linux",
	"bash",
	"git",
	"xss",
	"ssrf",
	"idor",
	"sqli",
	"rce",
	"csrf",
	"jwt",
	"oauth",
	"burp",
	"nmap",
	"ghidra",
	"pwn",
	"ctf",
	"htb",
	"0day",
	"$ whoami",
	"sudo -l",
	"chmod +x",
	"nc -lvnp",
	"0x41414141",
	"/etc/passwd",
	"127.0.0.1",
	"200 OK",
	"403",
	"segfault",
	"malloc",
	"get_next_line",
	"ft_printf",
];

// Deterministic shuffle so the field looks random but is stable between renders.
function mulberry32(seed: number) {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const rand = mulberry32(42);
const SEQUENCE = Array.from(
	{ length: 512 },
	() => WORDS[Math.floor(rand() * WORDS.length)],
);

// ── tuning ──────────────────────────────────────────────────────────────
const RADIUS = 110; // px around each trail point that lights characters up
const RADIUS_SQ = RADIUS * RADIUS;
const TRAIL_LIFE = 1333; // ms a trail point lives
const TRAIL_MAX = 60; // max trail points kept
const TRAIL_MIN_STEP_SQ = 36; // ignore moves under 6px
const TRAIL_SPACING = 12; // interpolate a point every 12px of fast movement
const RISE_MS = 50; // easing time constant when lighting up
const FALL_MS = 90; // easing time constant when fading out
const HIGHLIGHT_ALPHA = 0.92;
const BASE_ALPHA_MIN = 0.075;
const BASE_ALPHA_RANGE = 0.075;
const CELL = RADIUS; // spatial grid cell size

type Glyph = { ch: string; x: number; cx: number };
type Word = {
	y: number;
	cy: number;
	alpha: number;
	glyphs: Glyph[];
	levels: Float32Array;
};
type TrailPoint = { x: number; y: number; birth: number };

const baseAlpha = (i: number) =>
	BASE_ALPHA_MIN +
	((((i * 1103515245 + 12345) >>> 0) % 1000) / 1000) * BASE_ALPHA_RANGE;

const HeroBackdrop = () => {
	const rootRef = useRef<HTMLDivElement>(null);
	const innerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const root = rootRef.current;
		const inner = innerRef.current;
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!root || !inner || !canvas || !ctx) return;

		const hoverQuery = window.matchMedia(
			"(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)",
		);

		const base = document.createElement("canvas");
		const baseCtx = base.getContext("2d");
		if (!baseCtx) return;

		let words: Word[] = [];
		let grid = new Map<number, Map<number, Word[]>>();
		let font = "";
		let accentColor = "";
		let dpr = 1;
		let width = 0;
		let height = 0;

		const trail: TrailPoint[] = [];
		const active = new Set<Word>();
		let last: TrailPoint | undefined;
		let pending: { clientX: number; clientY: number } | undefined;
		let frame: number | undefined;
		let lastFrameTime: number | undefined;
		let visible = true;
		let disposed = false;

		const paint = () => {
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(base, 0, 0);
			if (active.size === 0) return;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.font = font;
			ctx.textBaseline = "top";
			ctx.fillStyle = accentColor;
			for (const w of active) {
				for (let i = 0; i < w.glyphs.length; i++) {
					const level = w.levels[i];
					if (level <= 0.001) continue;
					ctx.globalAlpha = HIGHLIGHT_ALPHA * level;
					ctx.fillText(w.glyphs[i].ch, w.glyphs[i].x, w.y);
				}
			}
			ctx.globalAlpha = 1;
		};

		// ── layout + base render ────────────────────────────────────────────
		const layout = () => {
			const style = getComputedStyle(canvas);
			width = inner.clientWidth;
			height = inner.clientHeight;
			if (!width || !height) return;

			dpr = window.devicePixelRatio || 1;
			font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
			accentColor = style.outlineColor;
			const fontSize = Number.parseFloat(style.fontSize);
			const lineHeight = Number.parseFloat(style.lineHeight) || fontSize * 1.5;
			const letterSpacing = Number.parseFloat(style.letterSpacing) || 0;
			const colGap = Number.parseFloat(style.columnGap) || 16;
			const rowGap = Number.parseFloat(style.rowGap) || 4;

			ctx.font = font;
			const charWidth = new Map<string, number>();
			const measure = (text: string) => {
				const glyphs: Glyph[] = [];
				let x = 0;
				for (const ch of text) {
					let w = charWidth.get(ch);
					if (w === undefined) {
						w = ctx.measureText(ch).width;
						charWidth.set(ch, w);
					}
					glyphs.push({ ch, x, cx: x + w / 2 });
					x += w + letterSpacing;
				}
				return { glyphs, width: Math.max(0, x - letterSpacing) };
			};
			const measured = SEQUENCE.map(measure);

			// Fill rows left to right, then centre each row.
			words = [];
			let seq = 0;
			for (let y = 0; y < height; y += lineHeight + rowGap) {
				const row: { m: (typeof measured)[number]; i: number }[] = [];
				let rowWidth = 0;
				while (true) {
					const i = seq % measured.length;
					const m = measured[i];
					const next = row.length === 0 ? m.width : rowWidth + colGap + m.width;
					if (row.length > 0 && next > width) break;
					row.push({ m, i });
					rowWidth = next;
					seq++;
				}
				let x = (width - rowWidth) / 2;
				for (const { m, i } of row) {
					words.push({
						y,
						cy: y + lineHeight / 2,
						alpha: baseAlpha(i),
						glyphs: m.glyphs.map((g) => ({
							ch: g.ch,
							x: x + g.x,
							cx: x + g.cx,
						})),
						levels: new Float32Array(m.glyphs.length),
					});
					x += m.width + colGap;
				}
			}

			grid = new Map();
			for (const w of words) {
				const row = Math.floor(w.cy / CELL);
				const start = w.glyphs[0]?.x ?? 0;
				const lastGlyph = w.glyphs[w.glyphs.length - 1];
				const end = lastGlyph ? lastGlyph.cx * 2 - lastGlyph.x : start;
				let cols = grid.get(row);
				if (!cols) {
					cols = new Map();
					grid.set(row, cols);
				}
				for (
					let c = Math.floor(start / CELL);
					c <= Math.floor(end / CELL);
					c++
				) {
					const bucket = cols.get(c);
					if (bucket) bucket.push(w);
					else cols.set(c, [w]);
				}
			}

			for (const c of [canvas, base]) {
				c.width = Math.round(width * dpr);
				c.height = Math.round(height * dpr);
			}
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;

			baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
			baseCtx.clearRect(0, 0, width, height);
			baseCtx.font = font;
			baseCtx.textBaseline = "top";
			baseCtx.fillStyle = style.color;
			for (const w of words) {
				baseCtx.globalAlpha = w.alpha;
				for (const g of w.glyphs) baseCtx.fillText(g.ch, g.x, w.y);
			}
			baseCtx.globalAlpha = 1;

			trail.length = 0;
			active.clear();
			last = undefined;
			paint();
		};

		// ── hover trail ─────────────────────────────────────────────────────
		const tick = (now: number) => {
			frame = undefined;

			if (pending) {
				// inner's rect already includes the CSS drift transform
				const rect = inner.getBoundingClientRect();
				const x = pending.clientX - rect.left;
				const y = pending.clientY - rect.top;
				pending = undefined;
				const dx = x - (last?.x ?? x);
				const dy = y - (last?.y ?? y);
				const distSq = dx * dx + dy * dy;
				if (!last || distSq >= TRAIL_MIN_STEP_SQ) {
					const steps =
						last && now - last.birth < TRAIL_LIFE
							? Math.min(
									TRAIL_MAX,
									Math.ceil(Math.sqrt(distSq) / TRAIL_SPACING),
								)
							: 1;
					const prevBirth = last?.birth ?? now;
					for (let s = 1; s <= steps; s++) {
						const k = s / steps;
						trail.push({
							x: x - dx * (1 - k),
							y: y - dy * (1 - k),
							birth: now - (now - prevBirth) * (1 - k),
						});
					}
					if (trail.length > TRAIL_MAX)
						trail.splice(0, trail.length - TRAIL_MAX);
					last = { x, y, birth: now };
				}
			}

			const dt = now - (lastFrameTime ?? now - 1000 / 60);
			lastFrameTime = now;
			while (trail.length && now - trail[0].birth >= TRAIL_LIFE) trail.shift();

			// words near any trail point, plus words still fading out
			const nearby = new Map<Word, TrailPoint[]>();
			for (const p of trail) {
				const row = Math.floor(p.y / CELL);
				const col = Math.floor(p.x / CELL);
				for (let r = row - 1; r <= row + 1; r++) {
					const cols = grid.get(r);
					if (!cols) continue;
					for (let c = col - 1; c <= col + 1; c++) {
						for (const w of cols.get(c) ?? []) {
							const list = nearby.get(w);
							if (!list) nearby.set(w, [p]);
							else if (list[list.length - 1] !== p) list.push(p);
						}
					}
				}
			}
			const candidates = new Set<Word>(active);
			for (const w of nearby.keys()) candidates.add(w);

			for (const w of candidates) {
				const points = nearby.get(w) ?? [];
				let max = 0;
				for (let i = 0; i < w.glyphs.length; i++) {
					let target = 0;
					for (const p of points) {
						const ddx = w.glyphs[i].cx - p.x;
						const ddy = w.cy - p.y;
						const d2 = ddx * ddx + ddy * ddy;
						if (d2 >= RADIUS_SQ) continue;
						const age = (now - p.birth) / TRAIL_LIFE;
						const falloff =
							(1 - Math.sqrt(d2) / RADIUS) ** (1 + age * 5) * (1 - age * age);
						if (falloff > target) target = falloff;
					}
					const current = w.levels[i];
					const tau = target > current ? RISE_MS : FALL_MS;
					const next = current + (target - current) * (1 - Math.exp(-dt / tau));
					w.levels[i] = next;
					if (next > max) max = next;
				}
				if (max > 0.001) active.add(w);
				else {
					w.levels.fill(0);
					active.delete(w);
				}
			}

			paint();

			if (visible && !document.hidden && (trail.length || active.size)) {
				frame = requestAnimationFrame(tick);
			} else {
				lastFrameTime = undefined;
			}
		};

		const onPointerMove = (e: PointerEvent) => {
			if (
				e.pointerType !== "mouse" ||
				!hoverQuery.matches ||
				!visible ||
				!words.length
			)
				return;
			const r = root.getBoundingClientRect();
			if (
				e.clientX < r.left ||
				e.clientX > r.right ||
				e.clientY < r.top ||
				e.clientY > r.bottom
			) {
				last = undefined;
				return;
			}
			pending = { clientX: e.clientX, clientY: e.clientY };
			if (frame === undefined) frame = requestAnimationFrame(tick);
		};

		// ── lifecycle ───────────────────────────────────────────────────────
		let layoutFrame: number | undefined;
		const scheduleLayout = () => {
			if (disposed || layoutFrame !== undefined) return;
			layoutFrame = requestAnimationFrame(() => {
				layoutFrame = undefined;
				layout();
			});
		};
		const setPlayState = () => {
			inner.style.animationPlayState =
				visible && !document.hidden ? "running" : "paused";
		};

		const resizeObserver = new ResizeObserver(scheduleLayout);
		resizeObserver.observe(inner);
		const intersectionObserver = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			setPlayState();
		});
		intersectionObserver.observe(root);

		window.addEventListener("pointermove", onPointerMove, { passive: true });
		document.addEventListener("visibilitychange", setPlayState);
		document.fonts?.ready.then(scheduleLayout);
		document.fonts?.addEventListener("loadingdone", scheduleLayout);
		scheduleLayout();

		return () => {
			disposed = true;
			if (frame !== undefined) cancelAnimationFrame(frame);
			if (layoutFrame !== undefined) cancelAnimationFrame(layoutFrame);
			resizeObserver.disconnect();
			intersectionObserver.disconnect();
			window.removeEventListener("pointermove", onPointerMove);
			document.removeEventListener("visibilitychange", setPlayState);
			document.fonts?.removeEventListener("loadingdone", scheduleLayout);
			inner.style.removeProperty("animation-play-state");
			base.width = 0;
			base.height = 0;
		};
	}, []);

	return (
		<>
			{/* full-bleed: spans the viewport width, centred on the hero */}
			<div
				ref={rootRef}
				aria-hidden="true"
				className="hero-backdrop pointer-events-none absolute inset-y-0 left-1/2 z-0 w-screen max-w-[1920px] -translate-x-1/2 select-none overflow-hidden"
			>
				<div className="hero-backdrop-spot absolute inset-0">
					<div
						ref={innerRef}
						className="hero-backdrop-inner absolute -inset-x-20 -inset-y-12"
					>
						{/* font, colours and gaps are read from this element's computed style */}
						<canvas
							ref={canvasRef}
							className="absolute left-0 top-0 gap-x-3.5 gap-y-0.5 font-mono text-[11px] leading-normal tracking-[0.02em] text-[#F2F0EA] outline-primary-400 md:gap-x-4 md:gap-y-1 md:text-xs"
						/>
					</div>
				</div>
			</div>
			{/* scrim stays aligned to the hero content, not the full-bleed layer */}
			<div
				aria-hidden="true"
				className="hero-backdrop-scrim pointer-events-none absolute inset-0"
			/>
			<DashedRule className="top-0" />
			<DashedRule className="bottom-0" />
		</>
	);
};

const DashedRule = ({ className }: { className: string }) => (
	<svg
		aria-hidden="true"
		preserveAspectRatio="none"
		className={`pointer-events-none absolute left-1/2 z-0 h-px w-screen -translate-x-1/2 ${className}`}
	>
		<line
			x1="0"
			y1="0.5"
			x2="100%"
			y2="0.5"
			stroke="hsl(var(--border))"
			strokeWidth="1"
			strokeDasharray="16 16"
		/>
	</svg>
);

export default HeroBackdrop;
