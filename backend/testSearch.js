
const { searchPDF } = require("./services/pdfService");

async function test() {
  const result = await searchPDF("waiting period pre existing disease");

  console.log("\nPOLICY EVIDENCE:\n");
  console.log(result || "No matching evidence found.");
}

test();
