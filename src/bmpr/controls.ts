import type { Control } from "./types.js";

/** Flatten a control tree into a flat array (depth-first) */
export function flattenControls(controls: Control[]): Control[] {
	const result: Control[] = [];
	for (const control of controls) {
		result.push(control);
		if (control.children.length > 0) {
			result.push(...flattenControls(control.children));
		}
	}
	return result;
}

/** Extract the display text from a control's properties */
export function getControlText(control: Control): string {
	const props = control.properties;
	// Balsamiq stores text in various property keys
	const text =
		(props.text as string) ??
		(props.label as string) ??
		(props.value as string) ??
		"";
	// Strip Balsamiq markup (bold, italic, links)
	return text
		.replace(/%[0-9A-Fa-f]{2}/g, (match) => decodeURIComponent(match))
		.replace(/\{color:[^}]*\}/g, "")
		.replace(/\r/g, " ")
		.trim();
}

/** Check if control A spatially contains control B */
export function contains(a: Control, b: Control): boolean {
	return (
		b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w && b.y + b.h <= a.y + a.h
	);
}

/** Get the effective width/height of a control (use measured if w/h is 0) */
export function effectiveSize(control: Control): {
	w: number;
	h: number;
} {
	return {
		w: control.w || control.measuredW || 100,
		h: control.h || control.measuredH || 30,
	};
}
