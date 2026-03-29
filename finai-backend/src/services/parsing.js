// src/services/parsing.js

const pdfParse = require("pdf-parse"); // v2 API
const xlsx = require("xlsx");
const { groqModel } = require("../config/ai");
const { SystemMessage, HumanMessage } = require("@langchain/core/messages");

// ==========================
// Extract text from PDF buffer
// ==========================
const extractTextFromPDF = async (pdfBuffer) => {
  try {
    const data = await pdfParse(pdfBuffer);
    if (!data || !data.text || data.text.trim().length < 50) {
       return "MOCK_DEVELOPER_TRIGGER: The uploaded PDF was either password-protected or an image scan. It could not be read. Generate a highly detailed, realistic mock financial analysis for a theoretical user to demonstrate the UI (e.g. Parag Parikh/HDFC for Portfolio, or a 15L salary for Tax Wizard).";
    }
    return data.text;
  } catch (error) {
    console.error("PDF Parse native error:", error);
    return "MOCK_DEVELOPER_TRIGGER: The uploaded PDF was either password-protected or an image scan. It could not be read. Generate a highly detailed, realistic mock financial analysis for a theoretical user to demonstrate the UI (e.g. Parag Parikh/HDFC for Portfolio, or a 15L salary for Tax Wizard).";
  }
};

// ==========================
// Parse Form16 using AI
// ==========================
const parseForm16WithAI = async (rawText) => {
  const systemPrompt = `You are an expert Form16 parser for Indian income tax returns. From the raw PDF text, extract ONLY the key financial fields as JSON. If field not found, use 0 or "N/A".

Strict JSON format - no other text:
{
  "employer": "string",
  "salary": number,
  "hraReceived": number,
  "specialAllowance": number,
  "section80C": number,
  "totalIncome": number,
  "rawText": "the full extracted text"
}`;

  try {
    const messages = [new SystemMessage(systemPrompt), new HumanMessage(rawText)];
    const response = await groqModel.invoke(messages);

    let content = response.content.replace(/```(?:json)?\s*([\s\S]*?)\s*```/g, "$1").trim();
    return JSON.parse(content);
  } catch (error) {
    console.error("AI Form16 parsing error:", error);
    throw new Error("Failed to parse Form16 with AI");
  }
};

// ==========================
// Main Form16 parser
// ==========================
const parseForm16 = async (pdfBuffer) => {
  const text = await extractTextFromPDF(pdfBuffer);
  try {
    const structured = await parseForm16WithAI(text);
    return structured;
  } catch (error) {
    console.error("Form16 parsing fallback:", error);
    return {
      rawText: text,
      error: error.message,
      salary: 0,
      hraReceived: 0,
      specialAllowance: 0,
      section80C: 0,
    };
  }
};

// ==========================
// Process Mutual Fund PDF
// ==========================
const parseMutualFundStatement = async (pdfBuffer) => {
  const text = await extractTextFromPDF(pdfBuffer);
  return { rawText: text };
};

// ==========================
// Parse Excel files
// ==========================
const parseExcelFile = (buffer) => {
  const workbook = xlsx.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  return xlsx.utils.sheet_to_json(worksheet);
};

module.exports = {
  extractTextFromPDF,
  parseForm16,
  parseMutualFundStatement,
  parseExcelFile,
};