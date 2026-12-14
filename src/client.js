export class RobloxOpenCloudClient {
  constructor(options = {}) {
    this.apiKey = options.apiKey || process.env.ROBLOX_OPENCLOUD_API_KEY || "";
    this.universeId = options.universeId || process.env.ROBLOX_UNIVERSE_ID || "";
    this.baseUrl = options.baseUrl || "https://apis.roblox.com";
    this.fetchImpl = options.fetchImpl || globalThis.fetch;
  }

  assertConfig(requireUniverse = true) {
    if (!this.apiKey) {
      throw new Error("Missing ROBLOX_OPENCLOUD_API_KEY environment variable.");
    }
    if (requireUniverse && !this.universeId) {
      throw new Error("Missing ROBLOX_UNIVERSE_ID environment variable.");
    }
  }

  async request(path, { method = "GET", body = null, query = null } = {}) {
    const url = new URL(path, this.baseUrl);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null) {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const headers = {
      "x-api-key": this.apiKey,
      "Accept": "application/json"
    };

    const init = { method, headers };
    if (body !== null) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }

    const res = await this.fetchImpl(url.toString(), init);
    const rawText = await res.text();
    let parsed = rawText;
    try {
      parsed = rawText ? JSON.parse(rawText) : {};
    } catch {
      // Keep raw text if response is non-JSON
    }

    if (!res.ok) {
      const detail = typeof parsed === "object" ? JSON.stringify(parsed) : String(parsed);
      throw new Error(`Roblox Open Cloud HTTP ${res.status}: ${detail}`);
    }

    return parsed;
  }

  async getDataStoreEntry({ datastoreName, entryKey, scope = "global", universeId }) {
    this.assertConfig(false);
    const uid = universeId || this.universeId;
    if (!uid) throw new Error("universeId is required.");
    const path = `/cloud/v2/universes/${encodeURIComponent(uid)}/data-stores/${encodeURIComponent(datastoreName)}/scopes/${encodeURIComponent(scope)}/entries/${encodeURIComponent(entryKey)}`;
    return this.request(path, { method: "GET" });
  }

  async setDataStoreEntry({ datastoreName, entryKey, value, scope = "global", universeId }) {
    this.assertConfig(false);
    const uid = universeId || this.universeId;
    if (!uid) throw new Error("universeId is required.");
    const path = `/cloud/v2/universes/${encodeURIComponent(uid)}/data-stores/${encodeURIComponent(datastoreName)}/scopes/${encodeURIComponent(scope)}/entries/${encodeURIComponent(entryKey)}`;
    return this.request(path, {
      method: "PATCH",
      query: { allowMissing: "true" },
      body: { value }
    });
  }

  async publishMessage({ topic, message, universeId }) {
    this.assertConfig(false);
    const uid = universeId || this.universeId;
    if (!uid) throw new Error("universeId is required.");
    const payload = typeof message === "string" ? message : JSON.stringify(message);
    const path = `/cloud/v2/universes/${encodeURIComponent(uid)}:publishMessage`;
    return this.request(path, {
      method: "POST",
      body: { topic, message: payload }
    });
  }

  async updateUserRestriction({ userId, active, durationSeconds, displayReason, privateReason, universeId }) {
    this.assertConfig(false);
    const uid = universeId || this.universeId;
    if (!uid) throw new Error("universeId is required.");
    const path = `/cloud/v2/universes/${encodeURIComponent(uid)}/user-restrictions/${encodeURIComponent(userId)}`;
    const gameJoinRestriction = {
      active: Boolean(active),
      displayReason: displayReason || "Restricted by administrator.",
      privateReason: privateReason || "Updated via roblox-opencloud-mcp"
    };
    if (durationSeconds && Number(durationSeconds) > 0) {
      gameJoinRestriction.duration = `${Number(durationSeconds)}s`;
    }
    return this.request(path, {
      method: "PATCH",
      query: { updateMask: "gameJoinRestriction" },
      body: { gameJoinRestriction }
    });
  }

  async setGroupMemberRole({ groupId, userId, roleId }) {
    this.assertConfig(false);
    const listPath = `/cloud/v2/groups/${encodeURIComponent(groupId)}/memberships`;
    const listData = await this.request(listPath, {
      method: "GET",
      query: { filter: `user == 'users/${userId}'`, maxPageSize: 1 }
    });

    const memberships = listData.groupMemberships || [];
    if (memberships.length === 0) {
      throw new Error(`User ${userId} is not a member of group ${groupId}.`);
    }

    const membershipPath = `/${memberships[0].path}`;
    return this.request(`/cloud/v2${membershipPath}`, {
      method: "PATCH",
      body: {
        role: `groups/${groupId}/roles/${roleId}`
      }
    });
  }
}
