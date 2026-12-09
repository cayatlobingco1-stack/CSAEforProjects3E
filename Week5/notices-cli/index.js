#!/usr/bin/env node
// notices-cli: add and list campus notices from the terminal.
// Notices are saved in notices.json next to this file.

const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "notices.json");

// ---------- Reading and writing the data file ----------

// Returns the saved notices as an array ([] if nothing is saved yet)
function loadNotices() {
  if (!fs.existsSync(DATA_FILE)) return [];

  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    if (!Array.isArray(data)) throw new Error("notices.json must hold an array");
    return data;
  } catch (err) {
    console.error(`Could not read notices.json: ${err.message}`);
    console.error("Fix the file or delete it to start fresh.");
    process.exit(1);
  }
}

function saveNotices(notices) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(notices, null, 2) + "\n", "utf8");
}

// ---------- Commands ----------

function addNotice(title, message) {
  if (!title || !message) {
    console.error('Usage: node index.js add "<title>" "<message>"');
    process.exit(1);
  }

  const notices = loadNotices();

  // Next id = highest id so far + 1
  const nextId = notices.reduce((max, n) => Math.max(max, n.id), 0) + 1;

  const notice = {
    id: nextId,
    title: title.trim(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };

  notices.push(notice);
  saveNotices(notices);
  console.log(`Notice #${notice.id} added: ${notice.title}`);
}

function listNotices() {
  const notices = loadNotices();

  if (notices.length === 0) {
    console.log('No notices yet. Add one with: node index.js add "<title>" "<message>"');
    return;
  }

  console.log(`Campus Notices (${notices.length})`);
  console.log("-".repeat(40));

  notices.forEach((n) => {
    const date = new Date(n.createdAt).toLocaleDateString();
    console.log(`#${n.id}  ${n.title}  (${date})`);
    console.log(`    ${n.message}`);
  });
}

function showHelp() {
  console.log(`notices-cli

Usage:
  node index.js add "<title>" "<message>"   Add a notice
  node index.js list                        Show all notices
  node index.js help                        Show this help

With npm:
  npm start -- add "<title>" "<message>"
  npm run list`);
}

// ---------- Run the right command ----------

// process.argv = [node, this file, command, ...arguments]
const [command, ...args] = process.argv.slice(2);

switch (command) {
  case "add":
    addNotice(args[0], args[1]);
    break;
  case "list":
    listNotices();
    break;
  case "help":
  case undefined:
    showHelp();
    break;
  default:
    console.error(`Unknown command: ${command}\n`);
    showHelp();
    process.exit(1);
}