const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const settings = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "hello-test-"));
process.on("exit", () => {
  fs.rmSync(path.join(settings, "language.txt"), { force: true });
  fs.rmdirSync(settings);
});

function check(label, args, expected, status = 0, error = "") {
  const program = path.join(__dirname, "hello.cjs");
  const result = spawnSync(process.execPath, [program, ...args], {
    env: { ...process.env, HELLO_SETTINGS_DIR: settings },
    encoding: "utf8"
  });
  if (result.error) throw result.error;
  const actual = result.stdout.replace(/\r?\n$/, "");
  const diagnostic = result.stderr.replace(/\r?\n$/, "");
  if (result.status === status && actual === expected && diagnostic === error) {
    console.log("PASS", label);
  } else {
    console.log("FAIL", label, "exit", result.status, "\n  Expected:", expected, error, "\n  Received:", actual, diagnostic);
    process.exitCode = 1;
  }
}

check("Full name", ["Juan", "Carlos", "Garcia", "Lopez"], "Hello, Juan Carlos Garcia Lopez!");
check("Nickname", ["Rigo"], "Hello, Rigo!");
check("Lowercase nickname", ["rigo"], "Hello, rigo!");
check("Quoted name", ["Ada Lovelace"], "Hello, Ada Lovelace!");
check("No name", [], "Hello, world!");
check("JSON without a name", ["--json"], '{"message":"Hello, world!"}');
check("JSON with nickname", ["Rigo", "--json"], '{"message":"Hello, Rigo!"}');
check("JSON with full name", ["Ada", "--json", "Lovelace"], '{"message":"Hello, Ada Lovelace!"}');
check("Uppercase full greeting", ["Ada", "Lovelace", "--uppercase"], "HELLO, ADA LOVELACE!");
check("Uppercase default", ["--uppercase"], "HELLO, WORLD!");
check("Uppercase JSON", ["--uppercase", "Ada", "--json", "Lovelace"], '{"message":"HELLO, ADA LOVELACE!"}');
check("Accented uppercase JSON", ["José", "Muñoz", "--uppercase", "--json"], '{"message":"HELLO, JOSÉ MUÑOZ!"}');
check("Code stays text", ["2 + 2"], "Hello, 2 + 2!");
check("Empty name", [""], "Hello, world!");
check("Spaces only", ["   "], "Hello, world!");
check("Blank JSON", ["   ", "--json"], '{"message":"Hello, world!"}');
check("Trim edges but preserve internal spaces", ["  Juan   Carlos  "], "Hello, Juan   Carlos!");
check("Tab only with uppercase JSON", ["\t", "--uppercase", "--json"], '{"message":"HELLO, WORLD!"}');
check("Quotes in JSON output", ['Sam "Ace"', "--json"], String.raw`{"message":"Hello, Sam \"Ace\"!"}`);

// Each check launches a new process with the same temporary preferences.
check("Choose Spanish", ["Rigo", "--language", "Spanish"], "¡Hola, Rigo!");
// Backdate the file so an immediate rewrite is visible even on coarse clocks.
const preference = path.join(settings, "language.txt");
const past = new Date("2000-01-01T00:00:00Z");
fs.utimesSync(preference, past, past);
const before = fs.statSync(preference).mtimeMs;
check("Repeat Spanish", ["Ana", "--language", "SPANISH"], "¡Hola, Ana!");
if (fs.statSync(preference).mtimeMs === before) {
  console.log("FAIL Repeated choice skipped the write");
  process.exitCode = 1;
} else {
  console.log("PASS Repeated choice rewrote the preference");
}
check("Remember Spanish", ["Ana"], "¡Hola, Ana!");
check("Spanish fallback", [], "¡Hola, mundo!");
check("Choose French", ["--language", "french", "Ada", "Lovelace"], "Bonjour, Ada Lovelace !");
check("Remember French", ["Rigo", "--uppercase", "--json"], '{"message":"BONJOUR, RIGO !"}');
const unsupported = "Error: Unsupported language. Using English for this greeting.";
check("Unknown language", ["Rigo", "--language", "italian"], "Hello, Rigo!", 1, unsupported);
check("Fallback JSON", ["--language", "invalid", "--uppercase", "--json"], '{"message":"HELLO, WORLD!"}', 1, unsupported);
check("French still saved", ["Rigo"], "Bonjour, Rigo !");
check("Missing language", ["--language"], "", 1, "Choose english, spanish or french.");
check("Keep previous choice", [], "Bonjour, le monde !");
check("Reset to English", ["--language", "english", "Rigo"], "Hello, Rigo!");
check("Remember English", ["Rigo"], "Hello, Rigo!");
