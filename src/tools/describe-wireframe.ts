import { openBmpr } from "../bmpr/database.js";
import { describeWireframe } from "../bmpr/describe.js";
import { findWireframe, parseControls } from "../bmpr/parser.js";

/** Generate a human-readable description of a wireframe's layout */
export async function describeWireframeTool(
	filePath: string,
	wireframe: string,
	detail: "summary" | "full" = "summary",
): Promise<string> {
	const db = await openBmpr(filePath);
	try {
		const found = findWireframe(db, wireframe);
		if (!found) {
			throw new Error(
				`Wireframe not found: "${wireframe}". Use list_wireframes to see available wireframes.`,
			);
		}

		const controls = parseControls(found.data);
		return describeWireframe(controls, detail);
	} finally {
		db.close();
	}
}
