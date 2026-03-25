import fs from "fs/promises";
import path from "path";
import ClientPage from "@/components/ClientPage";

export const dynamic = "force-dynamic";

async function getContent() {
  const filePath = path.join(process.cwd(), "src/data/content.json");
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data);
}

export default async function Home() {
  const content = await getContent();

  return <ClientPage initialContent={content} />;
}
