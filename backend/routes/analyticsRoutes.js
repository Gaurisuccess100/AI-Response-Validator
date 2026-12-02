
const express = require("express");
const router = express.Router();

// GET analytics from SQLite
router.get("/", (req, res) => {
  try {
    const db = req.app.locals.db;

    // 1. Overall Evaluation Statistics
    const stats = db.prepare(`
      SELECT
        COUNT(*) AS totalEvaluations,
        ROUND(AVG(accuracy), 2) AS averageAccuracy,
        ROUND(AVG(relevance), 2) AS averageRelevance,
        ROUND(AVG(completeness), 2) AS averageCompleteness,
        ROUND(AVG(hallucination_risk), 2) AS averageHallucinationRisk,

        SUM(CASE WHEN verdict = 'Correct' THEN 1 ELSE 0 END) AS correctCount,
        SUM(CASE WHEN verdict = 'Partially Correct' THEN 1 ELSE 0 END) AS partialCount,
        SUM(CASE WHEN verdict = 'Incorrect' THEN 1 ELSE 0 END) AS incorrectCount,
        SUM(CASE WHEN verdict = 'Insufficient Evidence' THEN 1 ELSE 0 END) AS insufficientCount

      FROM evaluations
    `).get();

    // 2. Verdict Distribution
    const verdicts = [
      {
        name: "Correct",
        value: stats.correctCount || 0
      },
      {
        name: "Partially Correct",
        value: stats.partialCount || 0
      },
      {
        name: "Incorrect",
        value: stats.incorrectCount || 0
      },
      {
        name: "Insufficient Evidence",
        value: stats.insufficientCount || 0
      }
    ];

    // 3. Evaluation-wise Accuracy Trend
    // Every evaluation gets its own graph point.
    const trend = db.prepare(`
      SELECT
        id,
        'Test ' || id AS date,
        accuracy,
        hallucination_risk AS risk
      FROM evaluations
      ORDER BY id ASC
    `).all();

    // 4. Recent Evaluations
    const recent = db.prepare(`
      SELECT
        id,
        question,
        accuracy,
        relevance,
        completeness,
        hallucination_risk,
        verdict,
        created_at
      FROM evaluations
      ORDER BY id DESC
      LIMIT 5
    `).all();

    // 5. Send Response
    res.json({
      success: true,
      stats,
      verdicts,
      trend,
      recent
    });

  } catch (error) {
    console.error("Analytics error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load analytics."
    });
  }
});

module.exports = router;
