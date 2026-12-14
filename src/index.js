import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { RobloxOpenCloudClient } from "./client.js";

export function createRobloxMcpServer(client = new RobloxOpenCloudClient()) {
  const server = new McpServer({
    name: "roblox-opencloud-mcp",
    version: "1.0.0"
  });

  server.tool(
    "roblox_datastore_get",
    "Read a JSON value from a Roblox Open Cloud v2 DataStore entry.",
    {
      datastoreName: z.string().min(1),
      entryKey: z.string().min(1),
      scope: z.string().default("global"),
      universeId: z.string().optional()
    },
    async (args) => {
      const data = await client.getDataStoreEntry(args);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "roblox_datastore_set",
    "Create or update a JSON value in a Roblox Open Cloud v2 DataStore entry.",
    {
      datastoreName: z.string().min(1),
      entryKey: z.string().min(1),
      value: z.any(),
      scope: z.string().default("global"),
      universeId: z.string().optional()
    },
    async (args) => {
      const data = await client.setDataStoreEntry(args);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "roblox_messaging_publish",
    "Publish a real-time message to all active Roblox game servers via MessagingService.",
    {
      topic: z.string().min(1).max(80),
      message: z.union([z.string(), z.record(z.any())]),
      universeId: z.string().optional()
    },
    async (args) => {
      const data = await client.publishMessage(args);
      return { content: [{ type: "text", text: JSON.stringify({ published: true, response: data }, null, 2) }] };
    }
  );

  server.tool(
    "roblox_user_restriction_update",
    "Ban or unban a Roblox player using the Open Cloud UserRestrictions v2 API.",
    {
      userId: z.string().min(1),
      active: z.boolean(),
      durationSeconds: z.number().int().positive().optional(),
      displayReason: z.string().optional(),
      privateReason: z.string().optional(),
      universeId: z.string().optional()
    },
    async (args) => {
      const data = await client.updateUserRestriction(args);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "roblox_group_set_role",
    "Update a user's rank/role inside a Roblox Group via Open Cloud v2.",
    {
      groupId: z.string().min(1),
      userId: z.string().min(1),
      roleId: z.string().min(1)
    },
    async (args) => {
      const data = await client.setGroupMemberRole(args);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  return server;
}

export async function startServer() {
  const server = createRobloxMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
