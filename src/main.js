import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import rateLimit from "express-rate-limit";
import createError from "http-errors";
import { StatusCodes } from "http-status-codes";
import morgan from "morgan";
import path from "path";
import downloadRouter from "./routes/download.route.js";
import getMeta from "./utils/getMeta.js";

// Load environment variables
dotenv.config();

// Setup dirname for ES6
const { __dirname } = getMeta(import.meta.url);

// App initialization
const app = express();

// View engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(morgan("dev"));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Use routes
app.use("/", downloadRouter);

// 404 handler
app.use((req, res, next) => {
  next(createError(StatusCodes.NOT_FOUND, "Page Not Found"));
});

// Global error handler
app.use((err, req, res, next) => {
  const status = err.status || StatusCodes.INTERNAL_SERVER_ERROR;
  const message = err.message || "Internal Server Error";
  res.status(status).render("error", { status, message });
});

// Server Start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
