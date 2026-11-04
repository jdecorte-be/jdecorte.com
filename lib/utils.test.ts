import { describe, expect, test } from "bun:test";
import { cn } from "./utils";

describe("cn", () => {
	test("joins class names and drops falsy values", () => {
		expect(cn("a", false && "b", undefined, null, "c")).toBe("a c");
	});

	test("supports object syntax", () => {
		expect(cn({ a: true, b: false })).toBe("a");
	});

	test("lets later Tailwind classes override conflicting earlier ones", () => {
		expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
	});
});
