/** Raw row from the RESOURCES table */
export interface ResourceRow {
	ID: string;
	BRANCHID: string;
	ATTRIBUTES: string;
	DATA: string;
}

/** Parsed RESOURCES.ATTRIBUTES JSON */
export interface ResourceAttributes {
	kind: string;
	name?: string;
	order?: number;
	parentID?: string;
	trashed?: boolean;
	thumbnailID?: string;
	notes?: string;
}

/** Raw row from the THUMBNAILS table */
export interface ThumbnailRow {
	ID: string;
	ATTRIBUTES: string;
	DATA: string;
}

/** Parsed THUMBNAILS.ATTRIBUTES JSON (v2.0 schema) */
export interface ThumbnailAttributes {
	branchID?: string;
	resourceID?: string;
	image?: string; // base64-encoded image data (v2.0 stores image here)
}

/** Resolved thumbnail image */
export interface ThumbnailImage {
	data: Buffer;
	mimeType: "image/png" | "image/jpeg";
}

/** Raw row from the INFO table */
export interface InfoRow {
	NAME: string;
	VALUE: string;
}

/** A single control in a wireframe */
export interface Control {
	ID: string;
	typeID: string;
	x: number;
	y: number;
	w: number;
	h: number;
	zOrder: number;
	measuredW: number;
	measuredH: number;
	properties: Record<string, unknown>;
	children: Control[];
}

/** Parsed mockup DATA JSON (the control tree) */
export interface MockupData {
	mockup: {
		controls?: {
			control?: RawControl[];
		};
		measuredW?: string;
		measuredH?: string;
		version?: string;
	};
}

/** Raw control as stored in .bmpr JSON (string coords) */
export interface RawControl {
	ID: string;
	typeID: string;
	x: string;
	y: string;
	w: string;
	h: string;
	zOrder: string;
	measuredW: string;
	measuredH: string;
	properties?: Record<string, unknown>;
	children?: {
		controls?: {
			control?: RawControl[];
		};
	};
}

/** A wireframe entry from list_wireframes */
export interface WireframeInfo {
	id: string;
	name: string;
	order: number;
	notes: string;
	thumbnailID: string;
}

/** Result from discover_projects */
export interface ProjectFile {
	path: string;
	size: number;
	modified: string;
}

/** A control match from search_controls */
export interface ControlMatch {
	wireframeName: string;
	wireframeId: string;
	controlId: string;
	typeID: string;
	text: string;
	x: number;
	y: number;
	w: number;
	h: number;
}

/** A positioned region for layout analysis */
export interface Region {
	label: string;
	controls: Control[];
}

/** Band classification for describe_wireframe */
export type BandType =
	| "header"
	| "footer"
	| "sidebar-left"
	| "sidebar-right"
	| "main";

export interface Band {
	type: BandType;
	y: number;
	height: number;
	controls: Control[];
}
