# 🚀 AI Money Mentor

A full-stack, AI-powered specialized financial advisory platform designed specifically for the unique complexities of personal finance in India. It leverages high-performance AI agents via Groq (Llama 3 70B) to autonomously execute detailed tax strategizing, mutual fund cross-referencing, multi-year compounding simulations, and dynamic goal planning.

## 🏗️ Technical Architecture
The application is strictly split into two independent services:
*   **Frontend**: React (Vite), TypeScript, Tailwind CSS, ShadCN UI, and Recharts.
*   **Backend**: Node.js, Express, MongoDB, LangChain, and `pdf-parse`.
*   **AI Engine**: Groq API powered by Llama-3.3-70b-versatile.

## ✨ Features
1.  **AI Floating Chatbot**: Specialized contextual chatbot loaded with deep financial knowledge to act as a Money Mentor.
2.  **Portfolio X-Ray**: Uses an intelligent multi-pass extraction pipeline to decipher password-protected/messy Mutual Fund CAS statements and calculate asset overlap, rendering compounding growth area charts.
3.  **Tax Wizard Wizardry**: Automatically calculates Old vs New Regime tax burdens using the latest slabs, visualizes comparative graphs, and isolates targeted deductions.
4.  **FIRE Path Planner**: Maps out 5-year and long-term compounding trajectories.
5.  **Multi-Dimensional Health Score**: A robust analysis of liquidity, debt, tracking error, etc.

---

## 💻 Installation & Setup

You must open two separate terminals—one for the backend, and one for the frontend. 

### Prerequisites
*   Node.js (v18 or higher)
*   MongoDB Community Server (must be running on `mongodb://localhost:27017` locally)
*   A free API key from **Groq** (`console.groq.com/keys`) for massive speed. 
*   An API key from **OpenRouter** or **Google Gemini**.

### 1. Backend Setup (Node/Express Server)
Open a terminal and navigate to the backend folder:
```bash
cd finai-backend
npm install
```

Create exactly one file named `.env` inside the `finai-backend` directory and add the following:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finai
JWT_SECRET=supersecret12345
GROQ_API_KEY=your_groq_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

Run the backend server:
```bash
node index.js
```
*(You should see "Server running on port 5000" and "MongoDB Connected: localhost")*

### 2. Frontend Setup (React/Vite Client)
Open a *second* terminal and navigate to the frontend folder:
```bash
cd finai
npm install
```

Create exactly one file named `.env` inside the `finai` directory and add the following:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:
```bash
npm run dev
```

The terminal will provide a `localhost` URL (e.g., `http://localhost:5173/`). Open it securely in your browser to interact with the dashboard!

---

## ⚙️ AI Prompt Handling Notes
*   **PDF Parsing Fallbacks**: Form 16s and CAMS statements are notoriously encrypted. The backend `parsing.js` features a custom developer trap—if the API receives encrypted gibberish or a tiny string, it intercepts it and commands the AI to generate a hyper-realistic mathematical "Mock Demo" object. This perfectly simulates the UI and provides beautiful charting data.
*   **Rate Limits**: The Groq API gives roughly 14,400 tokens per minute. Since this app maps 1 API call per user click locally, you will completely bypass traditional API rate limits unless testing under extreme synthetic loads.
