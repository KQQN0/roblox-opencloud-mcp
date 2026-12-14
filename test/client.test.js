import test from "node:test";
import assert from "node:assert/strict";
import { RobloxOpenCloudClient } from "../src/client.js";

test("getDataStoreEntry builds proper Open Cloud v2 URL and headers", async () => {
  let capturedUrl = "";
  let capturedHeaders = {};

  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedHeaders = init.headers;
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ value: { coins: 500 } })
    };
  };

  const client = new RobloxOpenCloudClient({
    apiKey: "test-key-123",
    universeId: "998877",
    fetchImpl: mockFetch
  });

  const res = await client.getDataStoreEntry({
    datastoreName: "PlayerData",
    entryKey: "user_1"
  });

  assert.equal(
    capturedUrl,
    "https://apis.roblox.com/cloud/v2/universes/998877/data-stores/PlayerData/scopes/global/entries/user_1"
  );
  assert.equal(capturedHeaders["x-api-key"], "test-key-123");
  assert.deepEqual(res, { value: { coins: 500 } });
});

test("publishMessage sends JSON-encoded payload", async () => {
  let capturedBody = null;

  const mockFetch = async (_url, init) => {
    capturedBody = JSON.parse(init.body);
    return {
      ok: true,
      status: 200,
      text: async () => "{}"
    };
  };

  const client = new RobloxOpenCloudClient({
    apiKey: "test-key-123",
    universeId: "998877",
    fetchImpl: mockFetch
  });

  await client.publishMessage({
    topic: "GlobalAnnouncement",
    message: { text: "Server restart in 5m" }
  });

  assert.equal(capturedBody.topic, "GlobalAnnouncement");
  assert.equal(capturedBody.message, JSON.stringify({ text: "Server restart in 5m" }));
});
