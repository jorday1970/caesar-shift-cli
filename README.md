# caesar-shift-cli

Caesar shift tool for single strings and newline-delimited JSON. The alphabet is
detected from the input, so Latin, Greek and Cyrillic text shift inside their own
letter ranges instead of being pushed through ASCII.

## Why

- Rot13 puzzles, fixtures and migration scripts need a quick reversible shift
- Mixed-script input breaks naive charCode loops
- JSONL keeps batch runs out of the shell history

## Behavior

- Letters shift inside the detected alphabet, everything else is copied as is
- --decode is the same operation with a negated shift
- Shifts wrap, so --shift -4 equals --shift 22 on Latin
- --alphabet latin|greek|cyrillic forces the range
- Each result is one JSON object per line on stdout

## Usage

```
node --experimental-strip-types src/cli.ts text "Hello" --shift 3
{"input":"Hello","output":"Khoor","alphabet":"latin","shift":3,"decoded":false}
```

Stream mode reads one object per line from stdin:

```
echo '{"text":"abc","shift":1}' | node --experimental-strip-types src/cli.ts stream
{"input":"abc","output":"bcd","alphabet":"latin","shift":1,"decoded":false}
```

## Caveats

- Only the three built-in alphabets are supported
- Combining marks, digits and whitespace pass through untouched
- Records without a text field are shifted as empty strings

## Tests

```
node --experimental-strip-types --test tests/
```
