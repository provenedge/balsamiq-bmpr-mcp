import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
	contains,
	flattenControls,
	getControlText,
} from "../src/bmpr/controls.js";
import { getProjectInfo, openBmpr } from "../src/bmpr/database.js";
import { describeWireframe } from "../src/bmpr/describe.js";
import {
	findWireframe,
	getThumbnail,
	listWireframes,
	parseControls,
} from "../src/bmpr/parser.js";
import { controlTypeName } from "../src/constants.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SIMPLE = join(__dirname, "fixtures", "simple.bmpr");
const EMPTY = join(__dirname, "fixtures", "empty.bmpr");

describe("database", () => {
	it("opens a valid .bmpr file", async () => {
		const db = await openBmpr(SIMPLE);
		expect(db).toBeDefined();
		db.close();
	});

	it("throws for non-.bmpr extension", async () => {
		await expect(openBmpr("/tmp/test.txt")).rejects.toThrow("Not a .bmpr file");
	});

	it("throws for missing file", async () => {
		await expect(openBmpr("/tmp/nonexistent.bmpr")).rejects.toThrow(
			"File not found",
		);
	});

	it("reads project info", async () => {
		const db = await openBmpr(SIMPLE);
		const info = getProjectInfo(db);
		expect(info.SchemaVersion).toBe("2.2");
		expect(info.name).toBe("Test Project");
		db.close();
	});
});

describe("parser", () => {
	it("lists non-trashed wireframes in order", async () => {
		const db = await openBmpr(SIMPLE);
		const wireframes = listWireframes(db);
		db.close();

		expect(wireframes).toHaveLength(2);
		expect(wireframes[0].name).toBe("Login");
		expect(wireframes[0].notes).toBe("Main login page");
		expect(wireframes[1].name).toBe("Dashboard");
	});

	it("returns empty list for project with no wireframes", async () => {
		const db = await openBmpr(EMPTY);
		const wireframes = listWireframes(db);
		db.close();

		expect(wireframes).toHaveLength(0);
	});

	it("finds wireframe by name (case-insensitive)", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "login");
		db.close();

		expect(found).not.toBeNull();
		expect(found!.attrs.name).toBe("Login");
	});

	it("finds wireframe by ID", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "dash-uuid-2");
		db.close();

		expect(found).not.toBeNull();
		expect(found!.attrs.name).toBe("Dashboard");
	});

	it("returns null for missing wireframe", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "nonexistent");
		db.close();

		expect(found).toBeNull();
	});

	it("parses controls from wireframe data", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "Login");
		db.close();

		const controls = parseControls(found!.data);
		expect(controls).toHaveLength(5);
		expect(controls[0].typeID).toBe("com.balsamiq.mockups::Title");
		expect(controls[0].x).toBe(100);
		expect(controls[0].properties.text).toBe("Login");
	});

	it("parses nested children", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "Dashboard");
		db.close();

		const controls = parseControls(found!.data);
		const browser = controls.find(
			(c) => c.typeID === "com.balsamiq.mockups::BrowserWindow",
		);
		expect(browser).toBeDefined();
		expect(browser!.children).toHaveLength(1);
		expect(browser!.children[0].typeID).toBe("com.balsamiq.mockups::MenuBar");
	});

	it("gets thumbnail via direct thumbnailID (v2.2+)", async () => {
		const db = await openBmpr(SIMPLE);
		const result = getThumbnail(db, "login-uuid-1", "thumb-1");
		db.close();

		expect(result).not.toBeNull();
		expect(result!.data.length).toBeGreaterThan(0);
		expect(result!.mimeType).toBe("image/png");
		// PNG magic bytes
		expect(result!.data[0]).toBe(0x89);
		expect(result!.data[1]).toBe(0x50); // P
	});

	it("returns null for missing thumbnail", async () => {
		const db = await openBmpr(SIMPLE);
		const result = getThumbnail(db, "nonexistent-resource");
		db.close();

		expect(result).toBeNull();
	});
});

describe("controls", () => {
	it("flattens control tree", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "Dashboard");
		db.close();

		const controls = parseControls(found!.data);
		const flat = flattenControls(controls);

		// Dashboard has: BrowserWindow (with 1 child MenuBar), DataGrid, Button, Paragraph = 5 total
		expect(flat.length).toBe(5);
	});

	it("extracts text from controls", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "Login");
		db.close();

		const controls = parseControls(found!.data);
		const button = controls.find(
			(c) => c.typeID === "com.balsamiq.mockups::Button",
		);
		expect(getControlText(button!)).toBe("Sign In");
	});

	it("returns empty string for controls without text", () => {
		const control = {
			ID: "x",
			typeID: "test",
			x: 0,
			y: 0,
			w: 100,
			h: 100,
			zOrder: 0,
			measuredW: 100,
			measuredH: 100,
			properties: {},
			children: [],
		};
		expect(getControlText(control)).toBe("");
	});

	it("detects spatial containment", () => {
		const outer = {
			ID: "a",
			typeID: "test",
			x: 0,
			y: 0,
			w: 200,
			h: 200,
			zOrder: 0,
			measuredW: 200,
			measuredH: 200,
			properties: {},
			children: [],
		};
		const inner = {
			ID: "b",
			typeID: "test",
			x: 10,
			y: 10,
			w: 50,
			h: 50,
			zOrder: 1,
			measuredW: 50,
			measuredH: 50,
			properties: {},
			children: [],
		};
		const outside = {
			ID: "c",
			typeID: "test",
			x: 300,
			y: 300,
			w: 50,
			h: 50,
			zOrder: 2,
			measuredW: 50,
			measuredH: 50,
			properties: {},
			children: [],
		};

		expect(contains(outer, inner)).toBe(true);
		expect(contains(outer, outside)).toBe(false);
		expect(contains(inner, outer)).toBe(false);
	});
});

describe("constants", () => {
	it("returns human-readable name for known typeID", () => {
		expect(controlTypeName("com.balsamiq.mockups::Button")).toBe("Button");
		expect(controlTypeName("com.balsamiq.mockups::DataGrid")).toBe(
			"Data Grid/Table",
		);
	});

	it("extracts short name for unknown typeID", () => {
		expect(controlTypeName("com.balsamiq.mockups::NewWidget")).toBe(
			"NewWidget",
		);
	});
});

describe("describe", () => {
	it("generates summary description", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "Login");
		db.close();

		const controls = parseControls(found!.data);
		const desc = describeWireframe(controls, "summary");

		expect(desc).toContain("Wireframe");
		expect(desc).toContain("5 controls");
	});

	it("generates full description", async () => {
		const db = await openBmpr(SIMPLE);
		const found = findWireframe(db, "Dashboard");
		db.close();

		const controls = parseControls(found!.data);
		const desc = describeWireframe(controls, "full");

		expect(desc).toContain("Wireframe layout");
		expect(desc).toContain("Header");
	});

	it("handles empty wireframe", () => {
		const desc = describeWireframe([], "summary");
		expect(desc).toBe("Empty wireframe with no controls.");
	});
});
