export type Category =
	| "Network & System"
	| "Low level"
	| "Web Dev"
	| "Cybersecurity";

export type Project = {
	title: string;
	size: "small" | "large";
	/** Overrides the CTA label derived from href */
	buttonText?: string;
	/** Tech stack, shown as chips on the card */
	tags?: string[];
	imgSrc: string;
	href: string;
	description: string;
	index: number;
};

export const projects: Record<Category, Project[]> = {
	"Network & System": [
		{
			title: "Bgp At Doors of Autonomous Systems is Simple (BADASS)",
			tags: ["BGP", "EVPN", "VXLAN", "GNS3"],
			size: "large",
			imgSrc: "/static/images/portfolio/badass/main.avif",
			href: "/writeups/bgp",
			description:
				"Built and tested BGP peering scenarios to understand route propagation, filtering, and autonomous system behavior.",
			index: 0,
		},
		{
			title: "Inception Of Things (IoT)",
			tags: ["K3s", "Vagrant", "Argo CD"],
			size: "small",
			imgSrc: "/static/images/portfolio/iot/main.avif",
			href: "https://github.com/jdecorte-be/inception-of-things",
			description:
				"Deployed containerized services on lightweight infrastructure with a focus on automation and observability.",
			index: 1,
		},
		{
			title: "AWS, Explained",
			tags: ["AWS", "IAM", "Cloud"],
			size: "small",
			imgSrc: "/static/images/portfolio/aws/architecture.avif",
			href: "/writeups/aws-fundamentals",
			description:
				"How the core AWS services fit together: accounts and IAM, VPC networking, compute, storage and data, and where the bill comes from.",
			index: 2,
		},
	],
	"Low level": [
		{
			title: "Web server in C++",
			tags: ["C++98", "HTTP/1.1", "CGI"],
			size: "large",
			imgSrc: "/static/images/portfolio/webserv/terminal.avif",
			href: "/writeups/webserv",
			description:
				"Implemented a standards-compliant HTTP/1.1 server in C++ featuring non-blocking I/O, request parsing, routing, and CGI execution.\n\nBuilt a flexible configuration system for virtual hosts, custom error pages, and limits, then validated behavior against real browser and benchmark clients.\n\nHardened the server with timeouts, error handling, and protocol edge-case tests to ensure reliable responses under load.",
			index: 0,
		},
		{
			title: "Get Next Line (GNL)",
			tags: ["C", "Memory"],
			size: "small",
			imgSrc: "/static/images/portfolio/gnl/code.avif",
			href: "/writeups/get-next-line",
			description:
				"Implemented the get_next_line function to read files line by line with efficient buffer management.",
			index: 1,
		},
		{
			title: "Minishell in C",
			tags: ["C", "Unix", "Processes"],
			size: "small",
			imgSrc: "/static/images/portfolio/minishell/session.mp4",
			href: "/writeups/minishell",
			description:
				"Recreated a Unix-like shell with pipelines, redirections, environment expansion, and built-in commands.",
			index: 2,
		},
	],
	"Web Dev": [
		{
			title: "Logs Dashboard",
			size: "small",
			imgSrc: "/static/images/portfolio/dashboard/walkthrough.mp4",
			href: "https://logs.jdecorte.com/en/wili-logs/main",
			description:
				"Built a web dashboard to ingest, filter, and visualize application logs for faster debugging and monitoring.",
			index: 1,
		},
		{
			title: "Checkmate: Chess vs AI",
			tags: ["Ruby", "Sinatra", "Negamax"],
			size: "large",
			imgSrc: "/static/images/portfolio/checkmate/main.avif",
			href: "https://github.com/jdecorte-be/checkmate",
			description:
				"Built a chess engine from scratch in Ruby, with no external chess library, served by a small Sinatra web app.\n\nImplemented fully legal move generation, including check, checkmate, stalemate, castling, en passant and promotion, with game state kept server-side as FEN.\n\nWrote an AI opponent using negamax search with alpha-beta pruning and a material + piece-square-table evaluation, with adjustable Elo tiers, a debug panel and a 1v1 mode for playing a friend.",
			index: 0,
		},
		{
			title: "Multiplayer Ping Pong Game",
			size: "small",
			imgSrc: "/static/images/portfolio/pong/PongGif.mp4",
			href: "https://transcendance.jdecorte.com/",
			description:
				"Created a real-time multiplayer pong game with matchmaking, live game state sync, and responsive controls.",
			index: 2,
		},
	],
	Cybersecurity: [
		{
			title: "d34th: A metamorphic malware",
			tags: ["x86-64", "ELF", "Linux"],
			size: "large",
			imgSrc: "/static/images/portfolio/death/main2.avif",
			href: "/writeups/x86-injection",
			description:
				"Built a proof-of-concept metamorphic malware that rewrites its own code on each run while keeping behavior stable.\n\nImplemented a mutation pipeline (instruction substitution, register renaming, and junk insertion) plus an injector/loader to execute the transformed payloads.\n\nAdded checks to verify output consistency across builds and to compare how different variants surface in static analysis.",
			index: 0,
		},
		{
			title: "Binary Exploitation Challenges",
			tags: ["Pwn", "ROP"],
			size: "small",
			imgSrc: "/static/images/portfolio/bin/main.avif",
			href: "https://github.com/jdecorte-be/binary-exploitation",
			description:
				"Solved pwn challenges involving stack overflows, ROP chains, and memory corruption primitives.",
			index: 1,
		},
		{
			title: "Woody Woodpacker",
			tags: ["ARM64", "Mach-O", "macOS"],
			size: "small",
			imgSrc: "/static/images/portfolio/woody/main.avif",
			href: "/writeups/macho-injection",
			description:
				"Built a packer that encrypts executable payloads and restores execution flow through runtime decryption.",
			index: 2,
		},
	],
};

export const CATEGORIES: Category[] = [
	"Web Dev",
	"Low level",
	"Cybersecurity",
	"Network & System",
];

/** Which column holds the large card on desktop; alternates for visual rhythm */
export const LARGE_CARD_SIDE: Record<Category, "left" | "right"> = {
	"Network & System": "left",
	"Low level": "right",
	"Web Dev": "right",
	Cybersecurity: "left",
};
