// ===== STEP 1: Create the app and choose a port =====
// Load the Express library from node_modules
const express = require("express");

// Calling express() creates the app. "app" is your whole server.
const app = express();

// The port the server listens on
const PORT = 3001;

// ===== STEP 2: Middleware - a logger that sees every request =====
// req  = what the browser asked for
// res  = what we will send back
// next = hands the request to the next handler
function logger(req, res, next) {
  // e.g. prints "GET /api/notices"
  console.log(`${req.method} ${req.url}`);

  // Pass the request on. Without next(),
  // the browser keeps loading forever.
  next();
}

// app.use() runs it for ALL requests
app.use(logger);

// ===== STEP 3: Serve the portal with express.static =====
// Send files from the "public" folder:
//   /index.html  ->  public/index.html
//   /styles.css  ->  public/styles.css
//   /app.js      ->  public/app.js
// This sits ABOVE the routes, so GET / sends public/index.html.
app.use(express.static("public"));

// ===== STEP 4: First routes - res.send() and res.json() =====
// GET /  ->  plain text.
// Because static is above this route and finds public/index.html,
// this only runs if index.html is missing.
app.get("/", (req, res) => {
  // res.send() sends text or HTML
  res.send("Hello from Express");
});

// A health check: is the server alive?
app.get("/api/health", (req, res) => {
  // res.json() converts the object to JSON
  // and sets Content-Type: application/json
  res.json({ status: "ok" });
});

// ===== STEP 5: Send data - the notices list =====
// Sample data, kept in memory (no database yet).
// It resets every time the server restarts.
const notices = [
  {
    id: 1,
    title: "Umali kayo, Manbasa tako!",
    message:
      "SVHS-LA, headed by School Principal I Ma'am Gina M. Perez, is in full support of the Santol District Reading Initiative to hone the literacy skills of every learner.",
  },
  {
    id: 2,
    title: "District Reading Assessment",
    message:
      "School heads across the elementary and secondary departments, led by Public Schools District Supervisor Dr. Aidena L. Nuesca, personally shared their time to conduct the reading assessment for our learners.",
  },
  {
    id: 3,
    title: "LUSDO ICT Section Technical Visit",
    message:
      "SVHS-LA, led by Ma'am Gina Perez, welcomed the LUSDO ICT Section headed by Sir Michael Morales on November 24, 2026 for technical assistance and validation of TALA enrollment, distributed LAPEL, and biometrics.",
  },
];

// GET /api/notices  ->  the whole array
app.get("/api/notices", (req, res) => {
  res.json(notices);
});

// ===== STEP 6: Route parameters - one notice by its id =====
// A colon in the path makes a placeholder.
// For /api/notices/2, req.params.id is the string "2".
app.get("/api/notices/:id", (req, res) => {
  // URL values are always strings: turn "2" into 2
  const id = Number(req.params.id);

  // find() gives the first match, or undefined
  const notice = notices.find((n) => n.id === id);

  if (!notice) {
    // 404 = Not Found. "return" stops the function
    // so we never send a second response.
    return res.status(404).json({ error: "Notice not found" });
  }

  // Found it: 200 is the default status
  res.json(notice);
});

// ===== STEP 7: Query strings - search the notices =====
// Everything after the ? arrives in req.query.
// /api/search?term=lib gives req.query.term = "lib"
app.get("/api/search", (req, res) => {
  // No term in the address? Use "" instead.
  // Every title contains "", so all notices match.
  // toLowerCase() makes "LIB" and "lib" the same.
  const term = (req.query.term || "").toLowerCase();

  // Keep only the notices whose title or message contains the term
  const found = notices.filter(
    (n) =>
      n.title.toLowerCase().includes(term) ||
      n.message.toLowerCase().includes(term)
  );

  res.json(found);
});

// ===== STEP 8: Catch what is left - 404 and error handlers =====
// These two go after ALL your routes.

// A route that fails on purpose, for testing
app.get("/api/boom", () => {
  throw new Error("test error");
});

// 404: no route matched the address
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler: FOUR parameters, err first.
// The four tell Express this one is for errors.
app.use((err, req, res, next) => {
  console.error(err); // full details for you
  res.status(500) // short message for users
    .json({ error: "Something went wrong" });
});

// Start listening. The arrow function runs once,
// when the server is ready. Keep this the LAST line.
app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));