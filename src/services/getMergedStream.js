import ytdl from "@distube/ytdl-core";
import cp from "child_process";
import ffmpegPath from "ffmpeg-static";
import { PassThrough } from "stream";

export default async function getMergedStream({ url, itag }) {
  if (!url || !itag) throw new Error("Missing URL or itag");

  const info = await ytdl.getInfo(url);
  const format = info.formats.find(
    (f) => f.itag.toString() === itag.toString()
  );
  if (!format) throw new Error("Format not found");

  const title = info.videoDetails.title.replace(/[^\w\s]/gi, "_");
  const filename = `rimon--ahmed--${title}.mp4`;
  const mimeType = "video/mp4";
  const isVideoOnly = format.hasVideo && !format.hasAudio;

  if (isVideoOnly) {
    const videoStream = ytdl(url, { quality: itag });
    const audioStream = ytdl(url, {
      quality: "highestaudio",
      filter: "audioonly",
    });

    const mergedStream = new PassThrough();

    const ffmpegProcess = cp.spawn(
      ffmpegPath,
      [
        "-i",
        "pipe:3",
        "-i",
        "pipe:4",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-c:v",
        "copy",
        "-c:a",
        "aac", // mp4 container compatible
        "-crf",
        "27",
        "-preset",
        "veryfast",
        "-movflags",
        "frag_keyframe+empty_moov",
        "-f",
        "mp4",
        "-loglevel",
        "error",
        "-",
      ],
      {
        stdio: ["pipe", "pipe", "pipe", "pipe", "pipe"],
      }
    );

    videoStream.pipe(ffmpegProcess.stdio[3]);
    audioStream.pipe(ffmpegProcess.stdio[4]);
    ffmpegProcess.stdio[1].pipe(mergedStream);

    let ffmpegLogs = "";
    ffmpegProcess.stdio[2].on("data", (chunk) => {
      ffmpegLogs += chunk.toString();
    });

    ffmpegProcess.on("exit", (code) => {
      if (code !== 0) {
        mergedStream.destroy(
          new Error(`ffmpeg exited with code ${code}:\n${ffmpegLogs}`)
        );
      } else {
        mergedStream.end();
      }
    });

    return { stream: mergedStream, filename, mimeType };
  } else {
    const stream = ytdl.downloadFromInfo(info, { quality: itag });
    return { stream, mimeType: format.mimeType.split(";")[0], filename };
  }
}
