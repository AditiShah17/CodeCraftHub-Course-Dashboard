const express = require("express");
const path = require("path");
const coursesRouter = require("./routes/courses");

const app = express();
const PORT = process.env.PORT || 3000;

// Use express.json() to parse incoming JSON request bodies.
app.use(express.json());

// Serve static files from the project root so index.html is available.
app.use(express.static(path.join(__dirname)));

// Route all /api/courses requests to the course router.
app.use("/api/courses", coursesRouter);

// Serve the front-end application from the root path.
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Catch-all route for unknown paths.
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`CodeCraftHub API is running on http://localhost:${PORT}`);
});
