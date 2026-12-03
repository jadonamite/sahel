import { extractText, getDocumentProxy } from "unpdf";
import { cleanRead, parseReply, READ_PROMPT, type ReadQuote } from "../core/read";

const MODEL = "qwen/qwen3.8-27b";

type Content = string | ({ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } })[];

async function ask(content: Content, key: string): Promise<ReadQuote> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, temperature: 0, max_tokens: 2000, messages: [{ role: "system", content: READ_PROMPT }, { role: "user", content }] }),
    signal: AbortSignal.timeout(40_000),
  });
  if (!res.ok) throw new Error(`Reader returned ${res.status}`);
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const reply = (body.choices?.[0]?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "");
  return cleanRead(parseReply(reply));
}

export const readText = (text: string, key: string) => ask(`The quote:\n\n${text.slice(0, 12_000)}`, key);

export const readImage = (bytes: ArrayBuffer, type: string, key: string) =>
  ask([{ type: "text", text: "Read this quote." }, { type: "image_url", image_url: { url: `data:${type};base64,${Buffer.from(bytes).toString("base64")}` } }], key);

// Text from a PDF's own text layer. A scanned PDF has none, and returns an empty string.
export async function pdfText(bytes: ArrayBuffer): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(bytes));
  const { text } = await extractText(pdf, { mergePages: true });
  return (Array.isArray(text) ? text.join("\n") : text).trim();
}
