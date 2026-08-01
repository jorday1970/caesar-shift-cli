export type Alphabet = {
  name: string;
  lower: string;
  upper: string;
};

export type ShiftOptions = {
  shift: number;
  alphabet?: Alphabet;
  decode?: boolean;
};

const LATIN: Alphabet = {
  name: "latin",
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
};

const GREEK: Alphabet = {
  name: "greek",
  lower: "αβγδεζηθικλμνξοπρστυφχψω",
  upper: "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ",
};

const CYRILLIC: Alphabet = {
  name: "cyrillic",
  lower: "абвгдежзийклмнопрстуфхцчшщъыьэюя",
  upper: "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ",
};

export const ALPHABETS: Alphabet[] = [LATIN, GREEK, CYRILLIC];

export function normalizeShift(shift: number, size: number): number {
  if (!Number.isInteger(shift)) {
    throw new TypeError(`shift must be an integer, got ${shift}`);
  }
  const wrapped = shift % size;
  return wrapped < 0 ? wrapped + size : wrapped;
}

function shiftChar(char: string, amount: number, alphabet: Alphabet): string {
  const lowerIndex = alphabet.lower.indexOf(char);
  if (lowerIndex >= 0) {
    return alphabet.lower[(lowerIndex + amount) % alphabet.lower.length];
  }
  const upperIndex = alphabet.upper.indexOf(char);
  if (upperIndex >= 0) {
    return alphabet.upper[(upperIndex + amount) % alphabet.upper.length];
  }
  return char;
}

export function detectAlphabet(text: string): Alphabet {
  let best = LATIN;
  let bestScore = 0;
  for (const alphabet of ALPHABETS) {
    let score = 0;
    for (const char of text) {
      if (alphabet.lower.includes(char) || alphabet.upper.includes(char)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      best = alphabet;
      bestScore = score;
    }
  }
  return best;
}

export function shiftText(text: string, options: ShiftOptions): string {
  const alphabet = options.alphabet ?? detectAlphabet(text);
  const direction = options.decode === true ? -1 : 1;
  const amount = normalizeShift(options.shift * direction, alphabet.lower.length);
  let output = "";
  for (const char of text) {
    output += shiftChar(char, amount, alphabet);
  }
  return output;
}
