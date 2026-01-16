import express from "express";
import * as dotenv from "dotenv";
import cors from "cors";

import connectDB from "./mongodb/connect.js";
import postRoutes from "./routes/postRoutes.js";
import dalleRoutes from "./routes/dalleRoutes.js";

dotenv.config(); // must be before using process.env

const app = express();
const PORT = process.env.PORT || 8080;

// --------------------
// Middleware
// --------------------
app.use(cors());
app.use(express.json({ limit: "50mb" }));

// --------------------
// Routes
// --------------------
app.use("/api/v1/posts", postRoutes);
app.use("/api/v1/dalle", dalleRoutes);

// --------------------
// Root Health Check
// --------------------
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Server running – Hugging Face DALL·E clone",
  });
});

// --------------------
// Start Server
// --------------------
const startServer = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGO_URI missing in .env file");
    }

    await connectDB(process.env.MONGODB_URL);

    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
  }
};

startServer();
