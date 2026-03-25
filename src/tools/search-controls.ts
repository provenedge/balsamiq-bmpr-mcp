import { flattenControls, getControlText } from "../bmpr/controls.js";
import { openBmpr, queryOne } from "../bmpr/database.js";
import { listWireframes, parseControls } from "../bmpr/parser.js";
import type { ControlMatch } from "../bmpr/types.js";

export interface SearchOptions {
	filePath: string;
	typeID?: string;
	text?: string;
	wireframe?: string;
}

/** Search for controls by typeID and/or text content */
export async function searchControlsTool(
	options: SearchOptions,
): Promise<ControlMatch[]> {
	const { filePath, typeID, text, wireframe } = options;

	if (!typeID && !text) {
		throw new Error("At least one of typeID or text must be provided.");
	}

	const db = await openBmpr(filePath);
	try {
		let wireframes = listWireframes(db);

		// Filter to specific wireframe if requested
		if (wireframe) {
			const needle = wireframe.toLowerCase();
			wireframes = wireframes.filter(
				(w) => w.name.toLowerCase() === needle || w.id === wireframe,
			);
			if (wireframes.length === 0) {
				throw new Error(
					`Wireframe not found: "${wireframe}". Use list_wireframes to see available wireframes.`,
				);
			}
		}

		const matches: ControlMatch[] = [];
		const textNeedle = text?.toLowerCase();

		for (const wf of wireframes) {
			const row = queryOne<{ DATA: string }>(
				db,
				"SELECT DATA FROM RESOURCES WHERE ID = ?",
				[wf.id],
			);
			if (!row) continue;

			const controls = parseControls(row.DATA);
			const flat = flattenControls(controls);

			for (const control of flat) {
				// Filter by typeID
				if (typeID && !control.typeID.includes(typeID)) continue;

				// Filter by text
				const controlText = getControlText(control);
				if (textNeedle && !controlText.toLowerCase().includes(textNeedle)) {
					continue;
				}

				matches.push({
					wireframeName: wf.name,
					wireframeId: wf.id,
					controlId: control.ID,
					typeID: control.typeID,
					text: controlText,
					x: control.x,
					y: control.y,
					w: control.w || control.measuredW,
					h: control.h || control.measuredH,
				});
			}
		}

		return matches;
	} finally {
		db.close();
	}
}
