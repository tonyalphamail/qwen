#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { Client } from '@notionhq/client';

// Get Notion API key from environment variable
const NOTION_API_KEY = process.env.NOTION_API_KEY;

if (!NOTION_API_KEY) {
  console.error('Error: NOTION_API_KEY environment variable is required');
  process.exit(1);
}

const notion = new Client({
  auth: NOTION_API_KEY,
});

const server = new Server(
  {
    name: 'notion-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_page',
        description: 'Retrieve a Notion page by ID',
        inputSchema: {
          type: 'object',
          properties: {
            page_id: {
              type: 'string',
              description: 'The ID of the Notion page to retrieve',
            },
          },
          required: ['page_id'],
        },
      },
      {
        name: 'get_database',
        description: 'Retrieve a Notion database by ID',
        inputSchema: {
          type: 'object',
          properties: {
            database_id: {
              type: 'string',
              description: 'The ID of the Notion database to retrieve',
            },
          },
          required: ['database_id'],
        },
      },
      {
        name: 'query_database',
        description: 'Query a Notion database with optional filters',
        inputSchema: {
          type: 'object',
          properties: {
            database_id: {
              type: 'string',
              description: 'The ID of the Notion database to query',
            },
            filter: {
              type: 'object',
              description: 'Optional filter object (see Notion API docs)',
            },
            sorts: {
              type: 'array',
              description: 'Optional sorts array (see Notion API docs)',
            },
            page_size: {
              type: 'number',
              description: 'Number of results per page (max 100)',
            },
          },
          required: ['database_id'],
        },
      },
      {
        name: 'create_page',
        description: 'Create a new page in Notion',
        inputSchema: {
          type: 'object',
          properties: {
            parent: {
              type: 'object',
              description: 'Parent object (database_id or page_id)',
            },
            properties: {
              type: 'object',
              description: 'Page properties (title, etc.)',
            },
            children: {
              type: 'array',
              description: 'Optional blocks to add to the page',
            },
          },
          required: ['parent', 'properties'],
        },
      },
      {
        name: 'update_page',
        description: 'Update an existing Notion page',
        inputSchema: {
          type: 'object',
          properties: {
            page_id: {
              type: 'string',
              description: 'The ID of the page to update',
            },
            properties: {
              type: 'object',
              description: 'Properties to update',
            },
          },
          required: ['page_id', 'properties'],
        },
      },
      {
        name: 'search',
        description: 'Search for pages and databases in Notion',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Search query string',
            },
            filter: {
              type: 'object',
              description: 'Optional filter (e.g., { property: "object", value: "page" })',
            },
          },
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'get_page': {
        const { page_id } = args;
        const page = await notion.pages.retrieve({ page_id });
        return {
          content: [{ type: 'text', text: JSON.stringify(page, null, 2) }],
        };
      }

      case 'get_database': {
        const { database_id } = args;
        const database = await notion.databases.retrieve({ database_id });
        return {
          content: [{ type: 'text', text: JSON.stringify(database, null, 2) }],
        };
      }

      case 'query_database': {
        const { database_id, filter, sorts, page_size } = args;
        const queryParams = { database_id };
        
        if (filter) queryParams.filter = filter;
        if (sorts) queryParams.sorts = sorts;
        if (page_size) queryParams.page_size = page_size;

        const results = await notion.databases.query(queryParams);
        return {
          content: [{ type: 'text', text: JSON.stringify(results, null, 2) }],
        };
      }

      case 'create_page': {
        const { parent, properties, children } = args;
        const pageParams = { parent, properties };
        
        if (children) pageParams.children = children;

        const page = await notion.pages.create(pageParams);
        return {
          content: [{ type: 'text', text: JSON.stringify(page, null, 2) }],
        };
      }

      case 'update_page': {
        const { page_id, properties } = args;
        const page = await notion.pages.update({ page_id, properties });
        return {
          content: [{ type: 'text', text: JSON.stringify(page, null, 2) }],
        };
      }

      case 'search': {
        const { query, filter } = args;
        const searchParams = {};
        
        if (query) searchParams.query = query;
        if (filter) searchParams.filter = filter;

        const results = await notion.search(searchParams);
        return {
          content: [{ type: 'text', text: JSON.stringify(results, null, 2) }],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Notion MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
