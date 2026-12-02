
const fs = require("fs");
const path = require("path");
const pdf = require("pdf-parse");

async function testPDF() {
  try {
    const filePath = path.join(__dirname, "uploads", "policy.pdf");

    if (!fs.existsSync(filePath)) {
      console.log("PDF file not found!");
      return;
    }

    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);

    console.log("PDF read successfully!");
    console.log("Total pages:", data.numpages);
    console.log("Extracted characters:", data.text.length);

    console.log("\nPDF CONTENT PREVIEW:\n");
    console.log(data.text.substring(0, 1500));

  } catch (error) {
    console.error("PDF reading error:", error.message);
  }
}

testPDF();
