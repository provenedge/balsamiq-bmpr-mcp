import { openBmpr } from "../bmpr/database.js";
import { findWireframe, parseControls } from "../bmpr/parser.js";
import type { Control } from "../bmpr/types.js";

export interface WireframeResult {
	id: string;
	name: string;
	controls: Control[];
}

/** Get the full control hierarchy for a wireframe */
export async function getWireframeTool(
	filePath: string,
	wireframe: string,
): Promise<WireframeResult> {
	const db = await openBmpr(filePath);
	try {
		const found = findWireframe(db, wireframe);
		if (!found) {
			throw new Error(
				`Wireframe not found: "${wireframe}". Use list_wireframes to see available wireframes.`,
			);
		}
		const controls = parseControls(found.data);
		return {
			id: found.id,
			name: found.attrs.name ?? "Untitled",
			controls,
		};
	} finally {
		db.close();
	}
}
