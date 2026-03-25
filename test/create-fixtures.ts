/**
 * Generate test .bmpr fixture files using sql.js.
 * Run: npx tsx test/create-fixtures.ts
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import initSqlJs from "sql.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixturesDir = join(__dirname, "fixtures");
mkdirSync(fixturesDir, { recursive: true });

const SQL = await initSqlJs();

function createBmprSchema(db: InstanceType<typeof SQL.Database>): void {
	db.run("CREATE TABLE INFO (NAME TEXT PRIMARY KEY, VALUE TEXT)");
	db.run(
		"CREATE TABLE RESOURCES (ID TEXT PRIMARY KEY, BRANCHID TEXT, ATTRIBUTES TEXT, DATA TEXT)",
	);
	db.run(
		"CREATE TABLE BRANCHES (ID TEXT PRIMARY KEY, ATTRIBUTES TEXT, DATA TEXT)",
	);
	db.run(
		"CREATE TABLE THUMBNAILS (ID TEXT PRIMARY KEY, ATTRIBUTES TEXT, DATA TEXT)",
	);
	db.run("INSERT INTO INFO VALUES (?, ?)", ["SchemaVersion", "2.2"]);
	db.run("INSERT INTO INFO VALUES (?, ?)", ["name", "Test Project"]);
	db.run("INSERT INTO BRANCHES VALUES (?, ?, ?)", [
		"Master",
		JSON.stringify({ fontFace: "balsamiq", skinName: "sketch" }),
		"{}",
	]);
}

function saveBmpr(db: InstanceType<typeof SQL.Database>, path: string): void {
	const data = db.export();
	writeFileSync(path, Buffer.from(data));
	db.close();
	console.log(`Created: ${path}`);
}

// 1. Simple fixture with 2 wireframes
function createSimpleFixture(): void {
	const dbPath = join(fixturesDir, "simple.bmpr");
	const db = new SQL.Database();
	createBmprSchema(db);

	// Wireframe 1: Login page
	const loginData = JSON.stringify({
		mockup: {
			controls: {
				control: [
					{
						ID: "c1",
						typeID: "com.balsamiq.mockups::Title",
						x: "100",
						y: "20",
						w: "300",
						h: "40",
						zOrder: "0",
						measuredW: "300",
						measuredH: "40",
						properties: { text: "Login" },
					},
					{
						ID: "c2",
						typeID: "com.balsamiq.mockups::TextInput",
						x: "100",
						y: "100",
						w: "250",
						h: "30",
						zOrder: "1",
						measuredW: "250",
						measuredH: "30",
						properties: { text: "Username" },
					},
					{
						ID: "c3",
						typeID: "com.balsamiq.mockups::TextInput",
						x: "100",
						y: "150",
						w: "250",
						h: "30",
						zOrder: "2",
						measuredW: "250",
						measuredH: "30",
						properties: { text: "Password" },
					},
					{
						ID: "c4",
						typeID: "com.balsamiq.mockups::Button",
						x: "100",
						y: "210",
						w: "120",
						h: "35",
						zOrder: "3",
						measuredW: "120",
						measuredH: "35",
						properties: { text: "Sign In" },
					},
					{
						ID: "c5",
						typeID: "com.balsamiq.mockups::Link",
						x: "100",
						y: "260",
						w: "150",
						h: "20",
						zOrder: "4",
						measuredW: "150",
						measuredH: "20",
						properties: { text: "Forgot Password?" },
					},
				],
			},
			measuredW: "500",
			measuredH: "350",
		},
	});

	// Create a tiny 1x1 PNG for thumbnail
	const minimalPng = Buffer.from(
		"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
		"base64",
	);
	const thumbnailBase64 = minimalPng.toString("base64");

	db.run("INSERT INTO RESOURCES VALUES (?, ?, ?, ?)", [
		"login-uuid-1",
		"Master",
		JSON.stringify({
			kind: "mockup",
			name: "Login",
			order: 0,
			thumbnailID: "thumb-1",
			notes: "Main login page",
		}),
		loginData,
	]);

	db.run("INSERT INTO THUMBNAILS VALUES (?, ?, ?)", [
		"thumb-1",
		"{}",
		thumbnailBase64,
	]);

	// Wireframe 2: Dashboard
	const dashboardData = JSON.stringify({
		mockup: {
			controls: {
				control: [
					{
						ID: "d1",
						typeID: "com.balsamiq.mockups::BrowserWindow",
						x: "0",
						y: "0",
						w: "800",
						h: "600",
						zOrder: "0",
						measuredW: "800",
						measuredH: "600",
						properties: { text: "Dashboard - MyApp" },
						children: {
							controls: {
								control: [
									{
										ID: "d2",
										typeID: "com.balsamiq.mockups::MenuBar",
										x: "0",
										y: "50",
										w: "800",
										h: "40",
										zOrder: "1",
										measuredW: "800",
										measuredH: "40",
										properties: {
											text: "Home, Settings, Profile, Logout",
										},
									},
								],
							},
						},
					},
					{
						ID: "d3",
						typeID: "com.balsamiq.mockups::DataGrid",
						x: "20",
						y: "120",
						w: "760",
						h: "300",
						zOrder: "2",
						measuredW: "760",
						measuredH: "300",
						properties: {
							text: "Name, Email, Status\nAlice, alice@example.com, Active\nBob, bob@example.com, Inactive",
						},
					},
					{
						ID: "d4",
						typeID: "com.balsamiq.mockups::Button",
						x: "20",
						y: "440",
						w: "120",
						h: "35",
						zOrder: "3",
						measuredW: "120",
						measuredH: "35",
						properties: { text: "Add User" },
					},
					{
						ID: "d5",
						typeID: "com.balsamiq.mockups::Paragraph",
						x: "20",
						y: "550",
						w: "760",
						h: "30",
						zOrder: "4",
						measuredW: "760",
						measuredH: "30",
						properties: { text: "\u00a9 2026 MyApp" },
					},
				],
			},
			measuredW: "800",
			measuredH: "600",
		},
	});

	db.run("INSERT INTO RESOURCES VALUES (?, ?, ?, ?)", [
		"dash-uuid-2",
		"Master",
		JSON.stringify({
			kind: "mockup",
			name: "Dashboard",
			order: 1,
			thumbnailID: "thumb-2",
			notes: "",
		}),
		dashboardData,
	]);

	db.run("INSERT INTO THUMBNAILS VALUES (?, ?, ?)", [
		"thumb-2",
		"{}",
		thumbnailBase64,
	]);

	// Trashed wireframe (should not appear in list)
	db.run("INSERT INTO RESOURCES VALUES (?, ?, ?, ?)", [
		"trashed-uuid-3",
		"Master",
		JSON.stringify({
			kind: "mockup",
			name: "Old Page",
			order: 2,
			trashed: true,
		}),
		JSON.stringify({ mockup: { controls: {} } }),
	]);

	// Non-mockup resource (should not appear)
	db.run("INSERT INTO RESOURCES VALUES (?, ?, ?, ?)", [
		"symbol-uuid-4",
		"Master",
		JSON.stringify({
			kind: "symbolLibrary",
			name: "My Symbols",
			order: 0,
		}),
		"{}",
	]);

	saveBmpr(db, dbPath);
}

// 2. Empty fixture (no wireframes)
function createEmptyFixture(): void {
	const dbPath = join(fixturesDir, "empty.bmpr");
	const db = new SQL.Database();
	createBmprSchema(db);
	saveBmpr(db, dbPath);
}

createSimpleFixture();
createEmptyFixture();
console.log("Done!");
