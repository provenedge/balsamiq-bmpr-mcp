import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { describeWireframeTool } from "./tools/describe-wireframe.js";
import { discoverProjects } from "./tools/discover-projects.js";
import { getThumbnailTool } from "./tools/get-thumbnail.js";
import { getWireframeTool } from "./tools/get-wireframe.js";
import { listWireframesTool } from "./tools/list-wireframes.js";
import { searchControlsTool } from "./tools/search-controls.js";

const TOOL_ANNOTATIONS = {
	readOnlyHint: true,
	destructiveHint: false,
	idempotentHint: true,
} as const;

export function createServer(): McpServer {
	const server = new McpServer({
		name: "balsamiq-bmpr-mcp",
		version: "0.1.0",
	});

	// 1. discover_projects
	server.tool(
		"discover_projects",
		"Find all Balsamiq .bmpr project files in a directory (recursive)",
		{
			directory: z
				.string()
				.describe("Directory path to search for .bmpr files"),
		},
		TOOL_ANNOTATIONS,
		async ({ directory }) => {
			try {
				const projects = discoverProjects(directory);
				if (projects.length === 0) {
					return {
						content: [
							{
								type: "text",
								text: `No .bmpr files found in ${directory}`,
							},
						],
					};
				}
				return {
					content: [
						{
							type: "text",
							text: projects
								.map(
									(p) =>
										`${p.path}\n  Size: ${(p.size / 1024).toFixed(1)} KB | Modified: ${p.modified}`,
								)
								.join("\n\n"),
						},
					],
				};
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	// 2. list_wireframes
	server.tool(
		"list_wireframes",
		"List all wireframes in a Balsamiq .bmpr project file",
		{ filePath: z.string().describe("Path to the .bmpr file") },
		TOOL_ANNOTATIONS,
		async ({ filePath }) => {
			try {
				const wireframes = await listWireframesTool(filePath);
				if (wireframes.length === 0) {
					return {
						content: [
							{
								type: "text",
								text: "No wireframes found in this project.",
							},
						],
					};
				}
				return {
					content: [
						{
							type: "text",
							text: wireframes
								.map((w, i) => {
									let line = `${i + 1}. ${w.name} (ID: ${w.id})`;
									if (w.notes) line += `\n   Notes: ${w.notes}`;
									return line;
								})
								.join("\n"),
						},
					],
				};
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	// 3. get_wireframe
	server.tool(
		"get_wireframe",
		"Get the full control hierarchy of a wireframe as structured JSON",
		{
			filePath: z.string().describe("Path to the .bmpr file"),
			wireframe: z.string().describe("Wireframe name or UUID"),
		},
		TOOL_ANNOTATIONS,
		async ({ filePath, wireframe }) => {
			try {
				const result = await getWireframeTool(filePath, wireframe);
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(result, null, 2),
						},
					],
				};
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	// 4. get_thumbnail
	server.tool(
		"get_thumbnail",
		"Get the PNG thumbnail image of a wireframe",
		{
			filePath: z.string().describe("Path to the .bmpr file"),
			wireframe: z.string().describe("Wireframe name or UUID"),
		},
		TOOL_ANNOTATIONS,
		async ({ filePath, wireframe }) => {
			try {
				const result = await getThumbnailTool(filePath, wireframe);
				return {
					content: [
						{
							type: "image",
							data: result.data,
							mimeType: result.mimeType,
						},
					],
				};
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	// 5. search_controls
	server.tool(
		"search_controls",
		"Search for controls by type and/or text content across wireframes",
		{
			filePath: z.string().describe("Path to the .bmpr file"),
			typeID: z
				.string()
				.optional()
				.describe(
					'Control type to search for (e.g. "Button", "TextInput", or full "com.balsamiq.mockups::Button")',
				),
			text: z
				.string()
				.optional()
				.describe("Text content to search for (case-insensitive)"),
			wireframe: z
				.string()
				.optional()
				.describe("Limit search to a specific wireframe (name or UUID)"),
		},
		TOOL_ANNOTATIONS,
		async ({ filePath, typeID, text, wireframe }) => {
			try {
				const matches = await searchControlsTool({
					filePath,
					typeID,
					text,
					wireframe,
				});
				if (matches.length === 0) {
					return {
						content: [
							{
								type: "text",
								text: "No matching controls found.",
							},
						],
					};
				}
				return {
					content: [
						{
							type: "text",
							text: matches
								.map(
									(m) =>
										`[${m.wireframeName}] ${m.typeID} at (${m.x},${m.y}) ${m.w}x${m.h}${m.text ? `: "${m.text}"` : ""}`,
								)
								.join("\n"),
						},
					],
				};
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	// 6. describe_wireframe
	server.tool(
		"describe_wireframe",
		"Get a human-readable layout description of a wireframe",
		{
			filePath: z.string().describe("Path to the .bmpr file"),
			wireframe: z.string().describe("Wireframe name or UUID"),
			detail: z
				.enum(["summary", "full"])
				.default("summary")
				.describe(
					'Level of detail: "summary" for overview, "full" for every control',
				),
		},
		TOOL_ANNOTATIONS,
		async ({ filePath, wireframe, detail }) => {
			try {
				const description = await describeWireframeTool(
					filePath,
					wireframe,
					detail,
				);
				return {
					content: [{ type: "text", text: description }],
				};
			} catch (error) {
				return errorResult(error);
			}
		},
	);

	return server;
}

function errorResult(error: unknown): {
	content: Array<{ type: "text"; text: string }>;
	isError: true;
} {
	const message = error instanceof Error ? error.message : String(error);
	return {
		content: [{ type: "text", text: `Error: ${message}` }],
		isError: true,
	};
}
