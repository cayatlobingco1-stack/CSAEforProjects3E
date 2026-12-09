const fs = require("fs");
const path = require("path");

const FILE_PATH = path.join(__dirname, "notices.json");

function readNotices() {
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, "[]\n", "utf8");
    return [];
  }

  const raw = fs.readFileSync(FILE_PATH, "utf8").trim();
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading notices.json:", err.message);
    return [];
  }
}

function writeNotices(notices) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(notices, null, 2) + "\n", "utf8");
}

const [command, title, message] = process.argv.slice(2);

if (command === "list") {
  const notices = readNotices();
  if (!notices.length) {
    console.log("No notices found.");
  } else {
    notices.forEach((n) => console.log(`${n.id}. ${n.title}: ${n.message}`));
  }
} else if (command === "add") {
  if (!title || !message) {
    console.log('Usage: node cli.js add "Title" "Message"');
  } else {
    const notices = readNotices();
    const nextId = notices.length ? Math.max(...notices.map((n) => Number(n.id) || 0)) + 1 : 1;
    notices.push({ id: nextId, title: title.trim(), message: message.trim() });
    writeNotices(notices);
    console.log(`Added notice ${nextId}.`);
  }
} else {
  console.log('Commands: list | add "Title" "Message"');
}