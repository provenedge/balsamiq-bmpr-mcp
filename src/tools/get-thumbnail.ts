import { openBmpr } from "../bmpr/database.js";
import { findWireframe, getThumbnail } from "../bmpr/parser.js";

const MAX_SIZE = 1_000_000; // 1MB MCP limit

export interface ThumbnailResult {
	data: string; // base64
	mimeType: "image/png" | "image/jpeg";
}

/** Get the PNG thumbnail for a wireframe */
export async function getThumbnailTool(
	filePath: string,
	wireframe: string,
): Promise<ThumbnailResult> {
	const db = await openBmpr(filePath);
	try {
		const found = findWireframe(db, wireframe);
		if (!found) {
			throw new Error(
				`Wireframe not found: "${wireframe}". Use list_wireframes to see available wireframes.`,
			);
		}

		const thumbnail = getThumbnail(db, found.id, found.attrs.thumbnailID);
		if (!thumbnail) {
			throw new Error(
				`No thumbnail available for wireframe "${found.attrs.name ?? wireframe}".`,
			);
		}

		if (thumbnail.data.length > MAX_SIZE) {
			throw new Error(
				`Thumbnail too large (${(thumbnail.data.length / 1024 / 1024).toFixed(1)}MB). MCP limit is 1MB.`,
			);
		}

		return {
			data: thumbnail.data.toString("base64"),
			mimeType: thumbnail.mimeType,
		};
	} finally {
		db.close();
	}
}
