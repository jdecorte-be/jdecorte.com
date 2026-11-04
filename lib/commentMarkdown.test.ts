import { describe, expect, test } from "bun:test";
import { escapeHtml, renderCommentMarkdown } from "./commentMarkdown";

describe("escapeHtml", () => {
	test("escapes all HTML-significant characters", () => {
		expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe(
			"&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;",
		);
	});

	test("leaves plain text untouched", () => {
		expect(escapeHtml("hello world")).toBe("hello world");
	});
});

describe("renderCommentMarkdown", () => {
	test("wraps plain text in a paragraph", () => {
		expect(renderCommentMarkdown("hello")).toBe("<p>hello</p>");
	});

	test("splits paragraphs on blank lines and converts single newlines to <br />", () => {
		expect(renderCommentMarkdown("a\nb\n\nc")).toBe("<p>a<br />b</p><p>c</p>");
	});

	test("renders bold and italic", () => {
		expect(renderCommentMarkdown("**bold** *it* _it2_")).toBe(
			"<p><strong>bold</strong> <em>it</em> <em>it2</em></p>",
		);
	});

	test("does not italicize underscores inside words", () => {
		expect(renderCommentMarkdown("snake_case_name")).toBe(
			"<p>snake_case_name</p>",
		);
	});

	test("renders inline code and protects its contents from other formatting", () => {
		expect(renderCommentMarkdown("`**not bold**`")).toBe(
			"<p><code>**not bold**</code></p>",
		);
	});

	test("renders safe links", () => {
		expect(renderCommentMarkdown("[site](https://example.com)")).toBe(
			'<p><a href="https://example.com" target="_blank" rel="noopener noreferrer nofollow ugc">site</a></p>',
		);
		expect(renderCommentMarkdown("[mail](mailto:a@b.c)")).toContain(
			'href="mailto:a@b.c"',
		);
	});

	describe("XSS safety", () => {
		test("escapes raw HTML", () => {
			const out = renderCommentMarkdown("<script>alert(1)</script>");
			expect(out).not.toContain("<script>");
			expect(out).toBe("<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>");
		});

		test.each([
			"javascript:alert(1)",
			"JavaScript:alert(1)",
			"data:text/html,<script>alert(1)</script>",
			"vbscript:msgbox(1)",
		])("does not linkify unsafe scheme %s", (url) => {
			const out = renderCommentMarkdown(`[click](${url})`);
			expect(out).not.toContain("<a ");
		});

		test("cannot break out of the href attribute", () => {
			const out = renderCommentMarkdown(
				'[x](https://e.com"onmouseover="alert(1))',
			);
			expect(out).not.toMatch(/"\s*onmouseover=/);
			expect(out).toContain("&quot;");
		});

		test("escapes HTML inside code spans", () => {
			expect(renderCommentMarkdown("`<img src=x onerror=alert(1)>`")).toBe(
				"<p><code>&lt;img src=x onerror=alert(1)&gt;</code></p>",
			);
		});

		test("a user-typed placeholder-looking string does not inject code spans", () => {
			// Plain-ASCII lookalikes of the internal placeholder must pass through.
			expect(renderCommentMarkdown("CODE0CODE")).toBe("<p>CODE0CODE</p>");
		});
	});
});
