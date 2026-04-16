# Notion MCP Server

A Model Context Protocol (MCP) server for interacting with Notion API.

## Features

This MCP server provides the following tools:

- **get_page**: Retrieve a Notion page by ID
- **get_database**: Retrieve a Notion database by ID
- **query_database**: Query a Notion database with optional filters and sorts
- **create_page**: Create a new page in Notion
- **update_page**: Update an existing Notion page
- **search**: Search for pages and databases in Notion

## Prerequisites

1. Node.js (v18 or later)
2. A Notion integration token (API key)
   - Go to [Notion Integrations](https://www.notion.so/my-integrations)
   - Click "New integration"
   - Copy the "Internal Integration Token"

## Installation

```bash
cd notion-mcp
npm install
```

## Configuration

Set the `NOTION_API_KEY` environment variable with your Notion integration token:

```bash
export NOTION_API_KEY=your_notion_integration_token
```

## Usage

### Running the server

```bash
npm start
```

Or directly:

```bash
node index.js
```

### MCP Client Configuration

Add this to your MCP client configuration (e.g., Claude Desktop config):

**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "notion": {
      "command": "node",
      "args": ["/path/to/notion-mcp/index.js"],
      "env": {
        "NOTION_API_KEY": "your_notion_integration_token"
      }
    }
  }
}
```

Alternatively, if you've linked the package globally:

```json
{
  "mcpServers": {
    "notion": {
      "command": "notion-mcp",
      "env": {
        "NOTION_API_KEY": "your_notion_integration_token"
      }
    }
  }
}
```

## Tool Examples

### Search for pages
```json
{
  "name": "search",
  "arguments": {
    "query": "project notes"
  }
}
```

### Query a database
```json
{
  "name": "query_database",
  "arguments": {
    "database_id": "your-database-id",
    "page_size": 10
  }
}
```

### Create a page
```json
{
  "name": "create_page",
  "arguments": {
    "parent": {
      "database_id": "your-database-id"
    },
    "properties": {
      "Name": {
        "title": [
          {
            "text": {
              "content": "New Page Title"
            }
          }
        ]
      }
    }
  }
}
```

### Get a page
```json
{
  "name": "get_page",
  "arguments": {
    "page_id": "your-page-id"
  }
}
```

## Linking Globally (Optional)

To use the server as a global command:

```bash
npm link
```

Then you can run it from anywhere using `notion-mcp`.

## License

ISC
