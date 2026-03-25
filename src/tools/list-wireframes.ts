import { openBmpr } from "../bmpr/database.js";
import { listWireframes } from "../bmpr/parser.js";
import type { WireframeInfo } from "../bmpr/types.js";

/** List all wireframes in a .bmpr file */
export async function listWireframesTool(
	filePath: string,
): Promise<WireframeInfo[]> {
	const db = await openBmpr(filePath);
	try {
		return listWireframes(db);
	} finally {
		db.close();
	}
}
