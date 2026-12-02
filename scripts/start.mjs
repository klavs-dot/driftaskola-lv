import { cp, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const standalone = resolve(".next/standalone");
const server = resolve(standalone, "server.js");

if (!existsSync(server)) {
  throw new Error("Vispirms palaidiet npm run build");
}

await mkdir(resolve(standalone, ".next"), { recursive: true });
await cp(".next/static", resolve(standalone, ".next/static"), { recursive: true });
if (existsSync("public")) {
  await cp("public", resolve(standalone, "public"), { recursive: true });
}

process.env.HOSTNAME ||= "0.0.0.0";
await import(pathToFileURL(server).href);
