import express from "express";
import {
  downloadVideo,
  getVideoInfo,
  showHomePage,
} from "../controllers/download.controller.js";

const router = express.Router();

router.get("/", showHomePage);
router.post("/", getVideoInfo);
router.get("/download", downloadVideo);

export default router;
