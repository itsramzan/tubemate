import asyncHandler from "express-async-handler";
import createError from "http-errors";
import { StatusCodes } from "http-status-codes";
import extractVideoInfo from "../services/extractVideoInfo.js";
import getMergedStream from "../services/getMergedStream.js";

export const showHomePage = asyncHandler(async (req, res) => {
  const videoURL = req.query.url;

  if (!videoURL) {
    return res.render("index", { error: null, info: null });
  }

  try {
    const info = await extractVideoInfo(videoURL);
    res.render("index", { error: null, info });
  } catch (err) {
    res.render("index", { error: err.message, info: null });
  }
});

export const getVideoInfo = asyncHandler(async (req, res) => {
  const videoURL = req.body.url?.trim();

  if (!videoURL) {
    return res.render("index", {
      error: "Please provide a YouTube URL",
      info: null,
    });
  }

  res.redirect("/?url=" + encodeURIComponent(videoURL));
});

export const downloadVideo = asyncHandler(async (req, res, next) => {
  try {
    const { url, itag } = req.query;

    const { stream, mimeType, filename } = await getMergedStream({ url, itag });

    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    stream.pipe(res);
  } catch (err) {
    console.error(err);
    next(createError(StatusCodes.BAD_REQUEST, "Download Failed"));
  }
});
