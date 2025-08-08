import ytdl from "@distube/ytdl-core";

export default async function extractVideoInfo(videoURL) {
  if (!ytdl.validateURL(videoURL)) {
    throw new Error("Invalid YouTube URL");
  }

  const info = await ytdl.getInfo(videoURL);
  const formats = info.formats;

  const audioOnly = formats.filter((f) => f.mimeType?.includes("audio/"));
  const videoOnly = formats.filter(
    (f) => f.mimeType?.includes("video/") && !f.hasAudio
  );
  const progressive = formats.filter(
    (f) => f.hasVideo && f.hasAudio && f.container === "mp4"
  );

  const formatMap = (fList, category, overrideType = null) =>
    fList.map((f) => ({
      quality: f.qualityLabel || overrideType || "Audio",
      itag: f.itag,
      sizeMB: f.contentLength
        ? (parseInt(f.contentLength) / (1024 * 1024)).toFixed(2)
        : "N/A",
      category,
      type: overrideType || f.qualityLabel || "Audio",
    }));

  const allFormats = [
    ...formatMap(progressive, "Progressive (Video+Audio)"),
    ...formatMap(videoOnly, "Video Only (will be merged with audio)"),
    ...formatMap(audioOnly, "Audio Only", "Audio"),
  ];

  return {
    title: info.videoDetails.title,
    channel: info.videoDetails.ownerChannelName,
    thumbnail: info.videoDetails.thumbnails?.at(-1)?.url,
    duration: info.videoDetails.lengthSeconds,
    videoURL,
    allFormats,
  };
}
