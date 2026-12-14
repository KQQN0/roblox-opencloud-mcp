#!/usr/bin/env node
import { startServer } from "../src/index.js";

startServer().catch((err) => {
  process.stderr.write(`[roblox-opencloud-mcp] Fatal startup error: ${err.message}\n`);
  process.exit(1);
});
