import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { describeWireframeTool } from "../src/tools/describe-wireframe.js";
import { discoverProjects } from "../src/tools/discover-projects.js";
import { getThumbnailTool } from "../src/tools/get-thumbnail.js";
import { getWireframeTool } from "../src/tools/get-wireframe.js";
import { listWireframesTool } from "../src/tools/list-wireframes.js";
import { searchControlsTool } from "../src/tools/search-controls.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixturesDir = join(__dirname, "fixtures");
const SIMPLE = join(fixturesDir, "simple.bmpr");

describe("discover_projects", () => {
	it("finds .bmpr files in directory", () => {
		const results = discoverProjects(fixturesDir);
		expect(results.length).toBeGreaterThanOrEqual(2);
		expect(results.every((r) => r.path.endsWith(".bmpr"))).toBe(true);
	});

	it("returns empty for directory with no .bmpr files", () => {
		// Use the src directory which has no .bmpr files
		const srcDir = join(dirname(fixturesDir), "..", "src");
		const results = discoverProjects(srcDir);
		expect(results).toHaveLength(0);
	});
});

describe("list_wireframes", () => {
	it("lists wireframes from .bmpr file", async () => {
		const wireframes = await listWireframesTool(SIMPLE);
		expect(wireframes).toHaveLength(2);
		expect(wireframes[0].name).toBe("Login");
		expect(wireframes[1].name).toBe("Dashboard");
	});
});

describe("get_wireframe", () => {
	it("returns control hierarchy by name", async () => {
		const result = await getWireframeTool(SIMPLE, "Login");
		expect(result.name).toBe("Login");
		expect(result.controls).toHaveLength(5);
		expect(result.controls[0].typeID).toContain("Title");
	});

	it("throws for missing wireframe", async () => {
		await expect(getWireframeTool(SIMPLE, "Nonexistent")).rejects.toThrow(
			"Wireframe not found",
		);
	});
});

describe("get_thumbnail", () => {
	it("returns PNG thumbnail", async () => {
		const result = await getThumbnailTool(SIMPLE, "Login");
		expect(result.mimeType).toBe("image/png");
		expect(result.data.length).toBeGreaterThan(0);
		// Verify it's valid base64 by decoding
		const buf = Buffer.from(result.data, "base64");
		expect(buf[0]).toBe(0x89); // PNG magic byte
	});
});

describe("search_controls", () => {
	it("finds controls by typeID", async () => {
		const matches = await searchControlsTool({
			filePath: SIMPLE,
			typeID: "Button",
		});
		// Login has 1 Button, Dashboard has 1 Button = 2
		expect(matches).toHaveLength(2);
		expect(matches.every((m) => m.typeID.includes("Button"))).toBe(true);
	});

	it("finds controls by text", async () => {
		const matches = await searchControlsTool({
			filePath: SIMPLE,
			text: "Sign In",
		});
		expect(matches).toHaveLength(1);
		expect(matches[0].wireframeName).toBe("Login");
		expect(matches[0].text).toBe("Sign In");
	});

	it("filters by wireframe name", async () => {
		const matches = await searchControlsTool({
			filePath: SIMPLE,
			typeID: "Button",
			wireframe: "Login",
		});
		expect(matches).toHaveLength(1);
		expect(matches[0].wireframeName).toBe("Login");
	});

	it("throws when no search criteria", async () => {
		await expect(searchControlsTool({ filePath: SIMPLE })).rejects.toThrow(
			"At least one of typeID or text",
		);
	});
});

describe("describe_wireframe", () => {
	it("returns summary description", async () => {
		const desc = await describeWireframeTool(SIMPLE, "Login", "summary");
		expect(desc).toContain("Wireframe");
		expect(desc).toContain("5 controls");
	});

	it("returns full description", async () => {
		const desc = await describeWireframeTool(SIMPLE, "Dashboard", "full");
		expect(desc).toContain("Wireframe layout");
	});

	it("throws for missing wireframe", async () => {
		await expect(describeWireframeTool(SIMPLE, "Nonexistent")).rejects.toThrow(
			"Wireframe not found",
		);
	});
});
