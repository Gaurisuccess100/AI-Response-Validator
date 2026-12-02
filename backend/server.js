require("dotenv").config();
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const Database = require("better-sqlite3");
const path = require("path");
const evaluationRoutes = require("./routes/evaluationRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// SQLite database
const dbPath = path.join(__dirname, "validator.db");
const db = new Database(dbPath);

// Create evaluations table
db.exec(`
  CREATE TABLE IF NOT EXISTS evaluations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    reference_answer TEXT,
    accuracy REAL,
    relevance REAL,
    completeness REAL,
    hallucination_risk REAL,
    verdict TEXT,
    explanation TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Make database available to routes
app.locals.db = db;
app.use("/api/evaluate", evaluationRoutes);
app.use("/api/analytics", analyticsRoutes);
// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "AI Response Validator Backend is running!",
    database: "SQLite connected"
  });
});

// Dashboard summary
app.get("/api/dashboard", (req, res) => {
  const total = db.prepare(
    "SELECT COUNT(*) AS total FROM evaluations"
  ).get();

  const average = db.prepare(`
    SELECT
      AVG(accuracy) AS accuracy,
      AVG(hallucination_risk) AS hallucination_risk
    FROM evaluations
  `).get();

  const recent = db.prepare(`
    SELECT * FROM evaluations
    ORDER BY created_at DESC
    LIMIT 5
  `).all();

  res.json({
    totalEvaluations: total.total,
    averageAccuracy: average.accuracy || 0,
    averageHallucinationRisk: average.hallucination_risk || 0,
    recentEvaluations: recent
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log("SQLite database connected successfully!");
});
