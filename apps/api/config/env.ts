import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function findRootEnv(): string | null {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let depth = 0; depth < 6; depth += 1) {
    const candidate = path.join(dir, ".env")
    const isRoot = fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))
    if(isRoot && fs.existsSync(candidate)) return candidate

    const parent = path.dirname(dir)
    if(parent === dir) break;
    dir = parent   // move up one level
  }
  return null
}

function findProductionEnv(): string | null {
    const here = path.dirname(fileURLToPath(import.meta.url))
    const candidate = [
        path.resolve(here, "../.env.production"),
        path.resolve(here, "../.env.production"),
        path.resolve(process.cwd(), ".env.production"),
    ];
    return candidate.find((file) => fs.existsSync(file)) ?? null
}

const productionEnvPath = process.env.NODE_ENV === "production" ? findProductionEnv() : null;
const envPath = productionEnvPath ?? findRootEnv()

if(productionEnvPath) {
    dotenv.config({path: productionEnvPath, quiet: true});
    console.log(`env loaded ${path.relative(process.cwd(), productionEnvPath) || ".env.production"}`)
} else if(envPath) {
    dotenv.config({path: envPath, quiet: true})
} else {
    dotenv.config({quiet: true})
}

if(process.env.NODE_ENV === "production" && (process.env.INTERNAL_API_KEY ?? "").trim().length < 16) {
    console.warn("[env INTERNAL_API_KEY is not set (or shorter then 16 characters). Set the same value on the API" + "the storefront and the dashboard, or every visitor behind a front server shares onee rate limit")
}

export const env = {
    nodeEnv: process.env.NODE_ENV ?? "development",
    isDevelopment: process.env.NODE_ENV ?? "development",
    isProduction: process.env.NODE_ENV ?? "production",

    clientUrl: process.env.CLEINT_URL ?? "http://localhost:3000",
    adminUrl: process.env.ADMIN_URL ?? "http://localhost:3001"
    
}

export default env