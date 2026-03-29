const { ChatGroq } = require('@langchain/groq');
const { ChatOpenAI } = require('@langchain/openai');
const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const dotenv = require('dotenv');

dotenv.config();

// Groq Model (Llama 3)
const groqModel = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: 'llama-3.3-70b-versatile', // Groq Llama 3.1 70B (replaces deprecated llama3-70b-8192)
    temperature: 0.2,
});

// OpenRouter Model (Free Tier Load Balancer)
const openRouterModel = new ChatOpenAI({
    openAIApiKey: process.env.OPENAI_API_KEY,
    configuration: {
        baseURL: 'https://openrouter.ai/api/v1',
    },
    modelName: 'meta-llama/llama-3-8b-instruct:free',
    temperature: 0.2,
});

// Gemini Flash Model
const geminiModel = new ChatGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: 'gemini-1.5-flash-latest',
    maxOutputTokens: 2048,
    temperature: 0.2,
});

module.exports = {
    groqModel,
    openRouterModel,
    geminiModel
};
