import { beforeEach, describe, expect, mock, test } from "bun:test";

let countResult = 0;
let lastQuery: Record<string, unknown> | undefined;

mock.module("./mongodb", () => ({
	getCommentsCollection: () => ({
		countDocuments: async (query: Record<string, unknown>) => {
			lastQuery = query;
			return countResult;
		},
	}),
}));

const { getClientIp, hashIp, isRateLimited } = await import(
	"./commentRateLimit"
);

const req = (headers: Record<string, string>) =>
	new Request("https://example.com", { headers });

describe("getClientIp", () => {
	test("uses the first x-forwarded-for entry", () => {
		expect(getClientIp(req({ "x-forwarded-for": " 1.2.3.4 , 5.6.7.8" }))).toBe(
			"1.2.3.4",
		);
	});

	test("falls back to x-real-ip", () => {
		expect(getClientIp(req({ "x-real-ip": "9.9.9.9" }))).toBe("9.9.9.9");
	});

	test("returns 'unknown' when no headers are present", () => {
		expect(getClientIp(req({}))).toBe("unknown");
	});
});

describe("hashIp", () => {
	test("produces a stable sha256 hex digest", () => {
		const hash = hashIp("1.2.3.4");
		expect(hash).toMatch(/^[0-9a-f]{64}$/);
		expect(hashIp("1.2.3.4")).toBe(hash);
		expect(hashIp("1.2.3.5")).not.toBe(hash);
	});

	test("does not contain the raw IP", () => {
		expect(hashIp("1.2.3.4")).not.toContain("1.2.3.4");
	});
});

describe("isRateLimited", () => {
	beforeEach(() => {
		countResult = 0;
		lastQuery = undefined;
	});

	test("allows when under the limit", async () => {
		countResult = 4;
		expect(await isRateLimited("abc")).toBe(false);
	});

	test("blocks at the limit", async () => {
		countResult = 5;
		expect(await isRateLimited("abc")).toBe(true);
	});

	test("queries by ipHash within a ~10 minute window", async () => {
		const before = Date.now();
		await isRateLimited("abc");
		expect(lastQuery?.ipHash).toBe("abc");
		const since = (lastQuery.createdAt as { $gte: Date }).$gte.getTime();
		expect(before - since).toBeGreaterThanOrEqual(10 * 60 * 1000 - 50);
		expect(before - since).toBeLessThanOrEqual(10 * 60 * 1000 + 50);
	});
});
