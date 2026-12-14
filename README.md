# roblox-opencloud-mcp

[![CI](https://github.com/KQQN0/roblox-opencloud-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/KQQN0/roblox-opencloud-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.17-green.svg)](https://nodejs.org)

An open-source **Model Context Protocol (MCP)** server that connects AI coding agents (**Codex CLI**, **Claude Code**, **Cursor**, **Windsurf**) directly to the **Roblox Open Cloud v2 API**.

Inspect live DataStores, broadcast `MessagingService` commands to active game servers, manage `UserRestrictions` bans, and assign Roblox Group roles directly from your terminal or IDE without `.ROBLOSECURITY` cookies.

---

## Available MCP Tools

| Tool Name | Description |
| :--- | :--- |
| `roblox_datastore_get` | Read JSON entries from any DataStore and scope. |
| `roblox_datastore_set` | Create or patch JSON entries in a DataStore (`allowMissing=true`). |
| `roblox_messaging_publish` | Broadcast cross-server messages via `MessagingService`. |
| `roblox_user_restriction_update` | Apply temporary or permanent bans via Open Cloud `UserRestrictions`. |
| `roblox_group_set_role` | Update a user's rank inside a Roblox Group via Open Cloud v2. |

---

## Quick Setup

### 1. Codex CLI (`~/.codex/config.toml`)
```toml
[mcp_servers.roblox_opencloud]
command = "npx"
args = ["-y", "roblox-opencloud-mcp"]

[mcp_servers.roblox_opencloud.env]
ROBLOX_OPENCLOUD_API_KEY = "your_open_cloud_api_key"
ROBLOX_UNIVERSE_ID = "your_universe_id"
```

### 2. Claude Code / Cursor (`mcp.json`)
```json
{
  "mcpServers": {
    "roblox-opencloud": {
      "command": "npx",
      "args": ["-y", "roblox-opencloud-mcp"],
      "env": {
        "ROBLOX_OPENCLOUD_API_KEY": "your_open_cloud_api_key",
        "ROBLOX_UNIVERSE_ID": "your_universe_id"
      }
    }
  }
}
```

---

## Security
* Uses official **Roblox Open Cloud API Keys** (`x-api-key`) scoped strictly to the permissions you enable in Creator Hub.
* Zero `.ROBLOSECURITY` session cookies required.

## License
MIT © [Kaan Yılmaz (KQQN0)](https://github.com/KQQN0)
