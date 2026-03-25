import {
	type Database,
	queryAll,
	queryOne,
	tableHasColumn,
} from "./database.js";
import type {
	Control,
	MockupData,
	RawControl,
	ResourceAttributes,
	ResourceRow,
	ThumbnailAttributes,
	ThumbnailImage,
	ThumbnailRow,
	WireframeInfo,
} from "./types.js";

/** List all non-trashed wireframes in a .bmpr database */
export function listWireframes(db: Database): WireframeInfo[] {
	const rows = queryAll<ResourceRow>(
		db,
		"SELECT ID, ATTRIBUTES FROM RESOURCES",
	);

	const wireframes: WireframeInfo[] = [];

	for (const row of rows) {
		const attrs = JSON.parse(row.ATTRIBUTES) as ResourceAttributes;
		if (attrs.kind !== "mockup" || attrs.trashed) continue;

		wireframes.push({
			id: row.ID,
			name: attrs.name ?? "Untitled",
			order: attrs.order ?? 0,
			notes: attrs.notes ?? "",
			thumbnailID: attrs.thumbnailID ?? "",
		});
	}

	wireframes.sort((a, b) => a.order - b.order);
	return wireframes;
}

/** Find a wireframe by name or ID */
export function findWireframe(
	db: Database,
	nameOrId: string,
): { id: string; attrs: ResourceAttributes; data: string } | null {
	const rows = queryAll<ResourceRow>(
		db,
		"SELECT ID, ATTRIBUTES, DATA FROM RESOURCES",
	);

	// Try exact name match first (case-insensitive)
	const needle = nameOrId.toLowerCase();
	for (const row of rows) {
		const attrs = JSON.parse(row.ATTRIBUTES) as ResourceAttributes;
		if (attrs.kind !== "mockup" || attrs.trashed) continue;
		if (attrs.name?.toLowerCase() === needle) {
			return { id: row.ID, attrs, data: row.DATA };
		}
	}

	// Try ID match
	for (const row of rows) {
		const attrs = JSON.parse(row.ATTRIBUTES) as ResourceAttributes;
		if (attrs.kind !== "mockup" || attrs.trashed) continue;
		if (row.ID === nameOrId) {
			return { id: row.ID, attrs, data: row.DATA };
		}
	}

	return null;
}

/** Normalize short typeIDs (e.g. "Button") to full form ("com.balsamiq.mockups::Button") */
function normalizeTypeID(typeID: string): string {
	if (!typeID) return typeID;
	if (typeID.includes("::")) return typeID;
	return `com.balsamiq.mockups::${typeID}`;
}

/** Parse a raw control into a typed Control with numeric coords */
function parseControl(raw: RawControl): Control {
	const children: Control[] = [];
	const rawChildren = raw.children?.controls?.control;
	if (rawChildren) {
		for (const child of rawChildren) {
			children.push(parseControl(child));
		}
	}

	const measuredW = Number(raw.measuredW) || 0;
	const measuredH = Number(raw.measuredH) || 0;

	return {
		ID: raw.ID,
		typeID: normalizeTypeID(raw.typeID),
		x: Number(raw.x) || 0,
		y: Number(raw.y) || 0,
		w: Number(raw.w) || measuredW,
		h: Number(raw.h) || measuredH,
		zOrder: Number(raw.zOrder) || 0,
		measuredW,
		measuredH,
		properties: raw.properties ?? {},
		children,
	};
}

/** Parse the control tree from a wireframe's DATA JSON */
export function parseControls(data: string): Control[] {
	const parsed = JSON.parse(data) as MockupData;
	const rawControls = parsed.mockup?.controls?.control;
	if (!rawControls) return [];
	return rawControls.map(parseControl);
}

/** Detect image mimeType from buffer magic bytes */
function detectMimeType(buf: Buffer): "image/png" | "image/jpeg" {
	if (buf[0] === 0x89 && buf[1] === 0x50) return "image/png";
	return "image/jpeg";
}

/**
 * Get a thumbnail image from the THUMBNAILS table.
 *
 * Handles two .bmpr schema versions:
 * - v2.2+: RESOURCES.ATTRIBUTES.thumbnailID → THUMBNAILS.ID, image in THUMBNAILS.DATA
 * - v2.0:  THUMBNAILS.ATTRIBUTES.resourceID → RESOURCES.ID, image in THUMBNAILS.ATTRIBUTES.image
 */
export function getThumbnail(
	db: Database,
	resourceId: string,
	thumbnailID?: string,
): ThumbnailImage | null {
	// Query all thumbnails — only select columns guaranteed to exist across schema versions.
	// v2.0 THUMBNAILS has (ID, ATTRIBUTES) only; v2.2+ adds a DATA column.
	const hasDataColumn = tableHasColumn(db, "THUMBNAILS", "DATA");
	const sql = hasDataColumn
		? "SELECT ID, ATTRIBUTES, DATA FROM THUMBNAILS"
		: "SELECT ID, ATTRIBUTES FROM THUMBNAILS";
	const allThumbs = queryAll<ThumbnailRow>(db, sql);

	// v2.2+: direct lookup by thumbnailID
	if (thumbnailID) {
		const row = allThumbs.find((t) => t.ID === thumbnailID);
		if (row) {
			const data = extractImageData(row);
			if (data) return { data, mimeType: detectMimeType(data) };
		}
	}

	// v2.0: reverse lookup by resourceID in THUMBNAILS.ATTRIBUTES
	for (const thumb of allThumbs) {
		const attrs = JSON.parse(thumb.ATTRIBUTES) as ThumbnailAttributes;
		if (attrs.resourceID === resourceId) {
			const data = extractImageData(thumb, attrs);
			if (data) return { data, mimeType: detectMimeType(data) };
		}
	}

	return null;
}

/** Extract base64 image data from a thumbnail row (checks DATA column, then ATTRIBUTES.image) */
function extractImageData(
	row: ThumbnailRow,
	attrs?: ThumbnailAttributes,
): Buffer | null {
	if (row.DATA) {
		return Buffer.from(row.DATA, "base64");
	}
	const parsedAttrs =
		attrs ?? (JSON.parse(row.ATTRIBUTES) as ThumbnailAttributes);
	if (parsedAttrs.image) {
		return Buffer.from(parsedAttrs.image, "base64");
	}
	return null;
}
