# balsamiq-bmpr-mcp

MCP server for reading Balsamiq wireframes (.bmpr files) — gives AI assistants visual and semantic access to your wireframes without Balsamiq Cloud.

## Install

```bash
npm install -g balsamiq-bmpr-mcp
```

Or run from source:

```bash
git clone https://github.com/provenedge/balsamiq-bmpr-mcp.git
cd balsamiq-bmpr-mcp
npm install && npm run build
```

## Setup

### Claude Code

```bash
claude mcp add balsamiq -- node /path/to/balsamiq-bmpr-mcp/dist/index.js
```

### Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "balsamiq": {
      "command": "node",
      "args": ["/path/to/balsamiq-bmpr-mcp/dist/index.js"]
    }
  }
}
```

## Tools

### `discover_projects`
Find all `.bmpr` files in a directory (recursive).

**Input:** `{ directory: "/path/to/wireframes" }`

### `list_wireframes`
List all wireframes in a `.bmpr` project file.

**Input:** `{ filePath: "/path/to/project.bmpr" }`

### `get_wireframe`
Get the full control hierarchy as structured JSON.

**Input:** `{ filePath: "...", wireframe: "Login" }` (name or UUID)

### `get_thumbnail`
Get the thumbnail image of a wireframe.

**Input:** `{ filePath: "...", wireframe: "Login" }`

Returns an MCP image content block that AI assistants can view directly.

### `search_controls`
Search for controls by type and/or text content across wireframes.

**Input:** `{ filePath: "...", typeID?: "Button", text?: "Submit", wireframe?: "Login" }`

### `describe_wireframe`
Get a human-readable layout description of a wireframe.

**Input:** `{ filePath: "...", wireframe: "Login", detail?: "summary" | "full" }`

## How it works

Balsamiq `.bmpr` files are SQLite databases. This server opens them read-only using `sql.js` (SQLite compiled to WebAssembly) and exposes the wireframe data through MCP tools. No native dependencies — works on any Node.js version without rebuilds. It never modifies your files.

Supports both `.bmpr` schema v2.0 (Balsamiq 3) and v2.2+ (Balsamiq Cloud / Wireframes 4).

## Development

```bash
npm install
npm run build
npm test

# Interactive testing with MCP Inspector
npm run inspect
```

## License

MIT
