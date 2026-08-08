import { createInterface } from "node:readline";
import type { Readable } from "node:stream";

export type JsonRecord = Record<string, unknown>;

export async function* readJsonl(input: Readable): AsyncGenerator<JsonRecord> {
  const lines = createInterface({ input, crlfDelay: Infinity });
  let index = 0;
  for await (const line of lines) {
    index += 1;
    const trimmed = line.trim();
    if (trimmed === "") {
      continue;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new Error(`line ${index}: invalid JSON`);
    }
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error(`line ${index}: expected a JSON object`);
    }
    yield parsed as JsonRecord;
  }
}

export function formatJsonl(record: JsonRecord): string {
  return `${JSON.stringify(record)}\n`;
}
