import { controlTypeName } from "../constants.js";
import { effectiveSize, flattenControls, getControlText } from "./controls.js";
import type { Band, BandType, Control } from "./types.js";

interface PositionedControl extends Control {
	effectiveW: number;
	effectiveH: number;
}

/** Add effective dimensions to controls */
function positioned(controls: Control[]): PositionedControl[] {
	return controls.map((c) => {
		const size = effectiveSize(c);
		return { ...c, effectiveW: size.w, effectiveH: size.h };
	});
}

/** Group controls into horizontal bands by Y position */
function groupIntoBands(
	controls: PositionedControl[],
	threshold = 30,
): PositionedControl[][] {
	if (controls.length === 0) return [];

	const sorted = [...controls].sort((a, b) => a.y - b.y);
	const bands: PositionedControl[][] = [[sorted[0]]];

	for (let i = 1; i < sorted.length; i++) {
		const current = sorted[i];
		const lastBand = bands[bands.length - 1];
		const lastY = lastBand[0].y;

		if (current.y - lastY <= threshold) {
			lastBand.push(current);
		} else {
			bands.push([current]);
		}
	}

	// Sort controls within each band left-to-right
	for (const band of bands) {
		band.sort((a, b) => a.x - b.x);
	}

	return bands;
}

/** Classify bands into layout regions */
function classifyBands(
	bands: PositionedControl[][],
	canvasHeight: number,
): Band[] {
	if (bands.length === 0) return [];

	const headerThreshold = canvasHeight * 0.15;
	const footerThreshold = canvasHeight * 0.85;

	return bands.map((controls) => {
		const y = controls[0].y;
		const maxBottom = Math.max(...controls.map((c) => c.y + c.effectiveH));
		const height = maxBottom - y;

		let type: BandType = "main";
		if (y < headerThreshold) {
			type = "header";
		} else if (y >= footerThreshold) {
			type = "footer";
		}

		return { type, y, height, controls };
	});
}

/** Describe a single control for text output */
function describeControl(control: PositionedControl): string {
	const typeName = controlTypeName(control.typeID);
	const text = getControlText(control);
	if (text) {
		return `${typeName}: "${text}"`;
	}
	return typeName;
}

/** Generate a summary description of a wireframe */
export function describeWireframe(
	controls: Control[],
	detail: "summary" | "full" = "summary",
): string {
	const flat = flattenControls(controls);
	const pos = positioned(flat);

	if (pos.length === 0) {
		return "Empty wireframe with no controls.";
	}

	// Calculate canvas bounds
	const maxX = Math.max(...pos.map((c) => c.x + c.effectiveW));
	const maxY = Math.max(...pos.map((c) => c.y + c.effectiveH));

	const bands = groupIntoBands(pos);
	const classified = classifyBands(bands, maxY);

	if (detail === "summary") {
		return generateSummary(classified, pos.length, maxX, maxY);
	}
	return generateFull(classified, maxX, maxY);
}

function generateSummary(
	bands: Band[],
	controlCount: number,
	width: number,
	height: number,
): string {
	const lines: string[] = [];
	lines.push(
		`Wireframe (${Math.round(width)}x${Math.round(height)}px, ${controlCount} controls):`,
	);

	const regionCounts: Record<BandType, number> = {
		header: 0,
		footer: 0,
		"sidebar-left": 0,
		"sidebar-right": 0,
		main: 0,
	};

	for (const band of bands) {
		regionCounts[band.type] += band.controls.length;
	}

	if (regionCounts.header > 0) {
		const headerBands = bands.filter((b) => b.type === "header");
		const headerControls = headerBands.flatMap((b) => b.controls);
		const types = [
			...new Set(headerControls.map((c) => controlTypeName(c.typeID))),
		];
		lines.push(`  Header: ${types.join(", ")}`);
	}

	if (regionCounts.main > 0) {
		const mainBands = bands.filter((b) => b.type === "main");
		const mainControls = mainBands.flatMap((b) => b.controls);
		const types = [
			...new Set(mainControls.map((c) => controlTypeName(c.typeID))),
		];
		lines.push(`  Main: ${types.join(", ")}`);
	}

	if (regionCounts.footer > 0) {
		const footerBands = bands.filter((b) => b.type === "footer");
		const footerControls = footerBands.flatMap((b) => b.controls);
		const types = [
			...new Set(footerControls.map((c) => controlTypeName(c.typeID))),
		];
		lines.push(`  Footer: ${types.join(", ")}`);
	}

	return lines.join("\n");
}

function generateFull(bands: Band[], width: number, height: number): string {
	const lines: string[] = [];
	lines.push(
		`Wireframe layout (${Math.round(width)}x${Math.round(height)}px):`,
	);
	lines.push("");

	for (const band of bands) {
		const regionLabel = band.type.charAt(0).toUpperCase() + band.type.slice(1);
		const yRange = `y: ${Math.round(band.y)}-${Math.round(band.y + band.height)}`;
		lines.push(`[${regionLabel}] (${yRange})`);

		for (const control of band.controls as PositionedControl[]) {
			const desc = describeControl(control);
			const pos = `(${Math.round(control.x)}, ${Math.round(control.y)}) ${Math.round(control.effectiveW)}x${Math.round(control.effectiveH)}`;
			lines.push(`  - ${desc} at ${pos}`);
		}
		lines.push("");
	}

	// Remove trailing empty lines
	while (lines.length > 0 && lines[lines.length - 1] === "") {
		lines.pop();
	}
	return lines.join("\n");
}
