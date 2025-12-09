import { config as loadEnv } from "dotenv";
import fs from "node:fs";
import path from "node:path";

const locateWorkspaceRoot = (): string => {
  let current = process.cwd();

  while (true) {
    if (fs.existsSync(path.join(current, "pnpm-workspace.yaml"))) {
      return current;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return current;
    }

    current = parent;
  }
};

const workspaceRoot = locateWorkspaceRoot();

const envFiles = [".env.test.local", ".env.test", ".env.local", ".env"];

for (const envFile of envFiles) {
  const fullPath = path.join(workspaceRoot, envFile);
  if (fs.existsSync(fullPath)) {
    loadEnv({ path: fullPath, override: false });
  }
}

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "postgres://postgres:postgres@localhost:5433/junea";
}

