import { existsSync, readFileSync } from "node:fs";
import initSqlJs, { type Database, type SqlValue } from "sql.js";

export type { Database } from "sql.js";

const REQUIRED_TABLES = ["INFO", "RESOURCES", "BRANCHES", "THUMBNAILS"];

let sqlJsPromise: ReturnType<typeof initSqlJs> | null = null;

function getSqlJs(): ReturnType<typeof initSqlJs> {
	if (!sqlJsPromise) {
		sqlJsPromise = initSqlJs();
	}
	return sqlJsPromise;
}

/** Open a .bmpr file as a read-only SQLite database and validate its structure */
export async function openBmpr(filePath: string): Promise<Database> {
	if (!filePath.endsWith(".bmpr")) {
		throw new Error(`Not a .bmpr file: ${filePath}`);
	}
	if (!existsSync(filePath)) {
		throw new Error(`File not found: ${filePath}`);
	}

	const SQL = await getSqlJs();
	const buffer = readFileSync(filePath);
	const db = new SQL.Database(buffer);

	// Validate required tables exist
	const result = db.exec("SELECT name FROM sqlite_master WHERE type='table'");
	const tableNames = new Set(
		result[0]?.values.map((row) => row[0] as string) ?? [],
	);
	const missing = REQUIRED_TABLES.filter((t) => !tableNames.has(t));

	if (missing.length > 0) {
		db.close();
		throw new Error(
			`Invalid .bmpr file (missing tables: ${missing.join(", ")}): ${filePath}`,
		);
	}

	return db;
}

/** Query all rows as typed objects */
export function queryAll<T>(
	db: Database,
	sql: string,
	params?: SqlValue[],
): T[] {
	const stmt = db.prepare(sql);
	if (params) stmt.bind(params);
	const rows: T[] = [];
	while (stmt.step()) {
		rows.push(stmt.getAsObject() as T);
	}
	stmt.free();
	return rows;
}

/** Query a single row as a typed object */
export function queryOne<T>(
	db: Database,
	sql: string,
	params?: SqlValue[],
): T | undefined {
	const stmt = db.prepare(sql);
	if (params) stmt.bind(params);
	let result: T | undefined;
	if (stmt.step()) {
		result = stmt.getAsObject() as T;
	}
	stmt.free();
	return result;
}

/** Check if a table has a specific column */
export function tableHasColumn(
	db: Database,
	table: string,
	column: string,
): boolean {
	const result = db.exec(`PRAGMA table_info(${table})`);
	if (!result[0]) return false;
	return result[0].values.some((row) => row[1] === column);
}

/** Get project metadata from the INFO table */
export function getProjectInfo(db: Database): Record<string, string> {
	const rows = queryAll<{ NAME: string; VALUE: string }>(
		db,
		"SELECT NAME, VALUE FROM INFO",
	);
	const info: Record<string, string> = {};
	for (const row of rows) {
		info[row.NAME] = row.VALUE;
	}
	return info;
}
