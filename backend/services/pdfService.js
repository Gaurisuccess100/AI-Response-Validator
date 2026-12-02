
const fs = require("fs");
const path = require("path");
const pdf = require("pdf-parse");

let cachedText = null;

async function loadPDF() {
  if (cachedText) {
    return cachedText;
  }

  const filePath = path.join(__dirname, "..", "uploads", "policy.pdf");

  if (!fs.existsSync(filePath)) {
    throw new Error("HDFC ERGO policy PDF not found.");
  }

  const buffer = fs.readFileSync(filePath);
  const data = await pdf(buffer);

  cachedText = data.text;

  return cachedText;
}

async function searchPDF(query) {
  const text = await loadPDF();

  const chunks = text
    .split(/\n\s*\n/)
    .map(chunk => chunk.trim())
    .filter(chunk => chunk.length > 30);

  const keywords = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(word => word.length > 2);

  const results = chunks
    .map((chunk, index) => {
      const lowerChunk = chunk.toLowerCase();

      const score = keywords.reduce((total, keyword) => {
        return total + (lowerChunk.includes(keyword) ? 1 : 0);
      }, 0);

      return { chunk, score, index };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return results.map(item => item.chunk).join("\n\n");
}

module.exports = { loadPDF, searchPDF };
