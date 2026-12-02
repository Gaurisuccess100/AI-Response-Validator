
const Groq = require("groq-sdk");
const { searchPDF } = require("./pdfService");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function evaluateAnswer(question, answer, referenceAnswer = "") {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing in .env file.");
  }

  // Retrieve relevant policy evidence
  const evidence = await searchPDF(question);

  if (!evidence) {
    throw new Error(
      "No relevant evidence found in the HDFC ERGO PDF for this question."
    );
  }

  const prompt = `
You are an AI Response Validator.

Evaluate the AI-generated answer using ONLY the provided HDFC ERGO policy evidence.

QUESTION:
${question}

AI GENERATED ANSWER:
${answer}

REFERENCE ANSWER:
${referenceAnswer || "Not provided"}

POLICY EVIDENCE:
${evidence}

Instructions:
1. Accuracy: Check whether the answer's claims match the evidence.
2. Relevance: Check whether the answer addresses the question.
3. Completeness: Check whether important details are missing.
4. Hallucination risk: Identify claims unsupported or contradicted by evidence.
5. Do not treat the optional reference answer as policy evidence.
6. If the evidence does not establish a claim, mark it unsupported rather than assuming it is false.
7. Scores must be between 0 and 10.
8. Hallucination risk must be between 0 (low) and 10 (high).
9. Verdict must be Correct, Partially Correct, Incorrect, or Insufficient Evidence.

Return ONLY valid JSON in this format:
{
  "accuracy": 0,
  "relevance": 0,
  "completeness": 0,
  "hallucinationRisk": 0,
  "verdict": "Correct",
  "explanation": "Brief explanation",
  "evidence": "Relevant supporting policy text"
}
`;

  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [
      {
        role: "system",
        content: "You are a careful evidence-based AI response evaluator. Return only valid JSON."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.1,
    max_completion_tokens: 1200,
    response_format: {
      type: "json_object"
    }
  });

  const content = completion.choices[0].message.content;

  const result = JSON.parse(content);

  return {
    ...result,
    evidence
  };
}

module.exports = { evaluateAnswer };
