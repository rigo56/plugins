const fs = require("node:fs");
const path = require("node:path");
const dir = process.env.HELLO_SETTINGS_DIR || path.join(require("node:os").homedir(), ".pstack-greeting");
const file = path.join(dir, "language.txt");
const greetings = {
  english: ["Hello, ", "world", "!"],
  spanish: ["¡Hola, ", "mundo", "!"],
  french: ["Bonjour, ", "le monde", " !"]
};

function chooseLanguage(choice) {
  if (choice !== undefined) {
    if (!choice || choice.startsWith("--")) {
      console.error("Choose english, spanish or french.");
      process.exit(1);
    }
    if (!Object.keys(greetings).includes(choice)) {
      console.error("Error: Unsupported language. Using English for this greeting.");
      process.exitCode = 1;
      return "english";
    }
    fs.mkdirSync(dir, {recursive:true});
    fs.writeFileSync(file, choice);
    return choice;
  }
  if (!fs.existsSync(file)) return "english";
  const saved = fs.readFileSync(file, "utf8").trim();
  return Object.keys(greetings).includes(saved) ? saved : "english";
}

function parseArguments(args) {
  const index = args.indexOf("--language");
  let choice;
  if (index >= 0) {
    choice = (args[index + 1] || "").toLowerCase();
    args.splice(index, 2);
    if (args.includes("--language")) {
      console.error("Choose one language at a time.");
      process.exit(1);
    }
  }
  return {
    choice,
    name: args.filter(arg => arg !== "--json" && arg !== "--uppercase").join(" ").trim(),
    uppercase: args.includes("--uppercase"),
    json: args.includes("--json")
  };
}

function createGreeting(name, uppercase, language) {
  const [prefix, fallback, suffix] = greetings[language];
  const greeting = prefix + (name || fallback) + suffix;
  return uppercase ? greeting.toUpperCase() : greeting;
}

function formatOutput(message, json) {
  return json ? JSON.stringify({ message }) : message;
}

const { name, uppercase, json, choice } = parseArguments(process.argv.slice(2));
const message = createGreeting(name, uppercase, chooseLanguage(choice));
console.log(formatOutput(message, json));
