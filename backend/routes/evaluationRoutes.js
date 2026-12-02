
const express = require("express");
const router = express.Router();

const { evaluateAnswer } = require("../services/groqService");

router.post("/", async (req, res) => {
  try {
    const { question, answer, referenceAnswer } = req.body;

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: "Question and AI answer are required."
      });
    }

    const result = await evaluateAnswer(
      question,
      answer,
      referenceAnswer || ""
    );

    const db = req.app.locals.db;

    const insert = db.prepare(`
      INSERT INTO evaluations (
        question,
        answer,
        reference_answer,
        accuracy,
        relevance,
        completeness,
        hallucination_risk,
        verdict,
        explanation
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const saved = insert.run(
      question,
      answer,
      referenceAnswer || "",
      result.accuracy,
      result.relevance,
      result.completeness,
      result.hallucinationRisk,
      result.verdict,
      result.explanation
    );

    res.json({
      success: true,
      evaluationId: saved.lastInsertRowid,
      result
    });

  } catch (error) {
    console.error("Evaluation error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
