import express from "express";
import * as dotenv from "dotenv";
import { HfInference } from "@huggingface/inference";

dotenv.config();

const router = express.Router();

// --------------------
// Hugging Face Client
// --------------------
if (!process.env.HUGGINGFACE_API_KEY) {
  throw new Error("HUGGINGFACE_API_KEY missing in .env file");
}

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

// --------------------
// Test Route
// --------------------
router.get("/", (req, res) => {
  res.status(200).json({
    message: "Hugging Face image route working",
  });
});

// --------------------
// Generate Image
// --------------------
router.post("/", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Valid prompt is required",
      });
    }

    // Hugging Face returns a Blob (not a buffer)
    const imageBlob = await hf.textToImage({
      model: "stabilityai/stable-diffusion-xl-base-1.0",
      inputs: prompt,
    });

    const arrayBuffer = await imageBlob.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString("base64");

    // IMPORTANT: send ONLY base64 string (frontend already prefixes)
    res.status(200).json({
      photo: base64Image,
    });

  } catch (error) {
    console.error("Hugging Face image generation failed:", error.message);

    res.status(500).json({
      error: "Image generation failed",
    });
  }
});

export default router;
