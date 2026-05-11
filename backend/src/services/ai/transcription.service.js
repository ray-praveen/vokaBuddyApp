import { openai } from "../../integrations/openai.js";
import { toFile } from "openai/uploads";

const SUPPORTED_MIME_TYPES = new Set([
  "audio/m4a",
  "audio/mp4",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/webm",
  "audio/x-m4a"
]);

export async function transcribeAudioBuffer({ buffer, mimetype }) {
  if (!buffer?.length) {
    const error = new Error("Audio file is required");
    error.status = 400;
    throw error;
  }

  if (mimetype && !SUPPORTED_MIME_TYPES.has(mimetype)) {
    const error = new Error("Unsupported audio format");
    error.status = 415;
    throw error;
  }

  if (!openai) {
    const error = new Error("Speech-to-text is unavailable");
    error.status = 503;
    throw error;
  }

  const file = await toFile(buffer, "voice-input.m4a", {
    type: mimetype || "audio/m4a"
  });

  const result = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1"
  });

  return (result?.text || "").trim();
}
