import { readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import type { ProjectFile } from "../bmpr/types.js";

/** Recursively find all .bmpr files in a directory */
export function discoverProjects(directory: string): ProjectFile[] {
	const dir = resolve(directory);
	const entries = readdirSync(dir, { recursive: true, encoding: "utf-8" });
	const results: ProjectFile[] = [];

	for (const entry of entries) {
		if (!entry.endsWith(".bmpr")) continue;
		const fullPath = join(dir, entry);
		try {
			const stat = statSync(fullPath);
			results.push({
				path: fullPath,
				size: stat.size,
				modified: stat.mtime.toISOString(),
			});
		} catch {
			// Skip files we can't stat (permissions, broken symlinks)
		}
	}

	results.sort((a, b) => a.path.localeCompare(b.path));
	return results;
}
