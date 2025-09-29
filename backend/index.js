import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";
import { globalLimiter } from "./middlewares/rateLimiter.js"; // ✅ Import limiter
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
connectDB();

// ✅ CORS setup for local + deployed frontend
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://portal-m082.onrender.com"
  ],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ✅ Apply global rate limiter before routes
app.set("trust proxy", 1); // trust proxy (important for production)
app.use(globalLimiter); // ✅ Global rate limiter applied here


// ✅ Route Mounting — Double check all are correct and NO extra colons
app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use("/api/v1/application", applicationRoute);



// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Function to generate response
const generate = async (prompt) => {
  try {
    const result = await model.generateContent(prompt);
    return result.response.text(); // Gemini response text
  } catch (err) {
    console.log("Gemini API error:", err);
    throw err;
  }
};

// Chatbot API route
app.post("/get-bot-response", async (req, res) => {
  const { inputText } = req.body; // match frontend key

  if (!inputText) {
    return res.status(400).json({ error: "No input provided" });
  }

  try {
    const result = await generate(inputText);
    res.json({ result }); // send { result: "..." } to frontend
  } catch (err) {
    console.error("Error generating bot response:", err);
    res.status(500).json({ error: "Failed to get bot response" });
  }
});


const port = process.env.PORT || 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Server running at port ${port}`);
});

