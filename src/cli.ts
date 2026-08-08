#!/usr/bin/env node
import process from "node:process";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { ALPHABETS, detectAlphabet, shiftText } from "./caesar.ts";
import type { Alphabet } from "./caesar.ts";
import { formatJsonl, readJsonl } from "./jsonl.ts";

const USAGE = [
  "usage: caesar <text|stream> [options] [text]",
  "",
  "options:",
  "  --shift <n>        letters to move, may be negative (default 3)",
  "  --decode           negate the shift before applying it",
  "  --alphabet <name>  latin, greek or cyrillic (default: detect)",
  "  -h, --help         print this message",
].join("\n");

type CliOptions = {
  shift: string;
  decode: boolean;
  alphabet?: string;
  help: boolean;
};

type ShiftResult = {
  input: string;
  output: string;
  alphabet: string;
  shift: number;
  decoded: boolean;
};

export function resolveAlphabet(name: string | undefined): Alphabet | undefined {
  if (name === undefined) {
    return undefined;
  }
  const match = ALPHABETS.find((alphabet) => alphabet.name === name);
  if (match === undefined) {
    throw new Error(`unknown alphabet: ${name}`);
  }
  return match;
}

export function buildResult(
  input: string,
  shift: number,
  decode: boolean,
  alphabetName?: string,
): ShiftResult {
  const alphabet = resolveAlphabet(alphabetName) ?? detectAlphabet(input);
  const output = shiftText(input, { shift, decode, alphabet });
  return { input, output, alphabet: alphabet.name, shift, decoded: decode };
}

function parseCli(argv: string[]): { options: CliOptions; positionals: string[] } {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      shift: { type: "string", default: "3" },
      decode: { type: "boolean", default: false },
      alphabet: { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  return {
    options: {
      shift: values.shift ?? "3",
      decode: values.decode === true,
      alphabet: values.alphabet,
      help: values.help === true,
    },
    positionals,
  };
}

export async function main(argv: string[]): Promise<number> {
  let parsed: { options: CliOptions; positionals: string[] };
  try {
    parsed = parseCli(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    return 2;
  }

  const { options, positionals } = parsed;
  if (options.help) {
    process.stdout.write(`${USAGE}\n`);
    return 0;
  }
  if (positionals.length === 0) {
    process.stderr.write(`${USAGE}\n`);
    return 2;
  }

  const shift = Number(options.shift);
  if (!Number.isInteger(shift)) {
    process.stderr.write(`shift must be an integer, got ${options.shift}\n`);
    return 2;
  }

  const command = positionals[0];
  try {
    if (command === "text") {
      const input = positionals.slice(1).join(" ");
      process.stdout.write(formatJsonl(buildResult(input, shift, options.decode, options.alphabet)));
      return 0;
    }
    if (command === "stream") {
      for await (const record of readJsonl(process.stdin)) {
        const input = typeof record.text === "string" ? record.text : "";
        const recordShift = typeof record.shift === "number" ? record.shift : shift;
        const recordDecode = typeof record.decode === "boolean" ? record.decode : options.decode;
        const result = buildResult(input, recordShift, recordDecode, options.alphabet);
        process.stdout.write(formatJsonl(result));
      }
      return 0;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    return 1;
  }

  process.stderr.write(`unknown command: ${command}\n`);
  return 2;
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
