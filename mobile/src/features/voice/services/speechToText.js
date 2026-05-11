import { apiClient } from "../../../services/api/client";
import { endpoints } from "../../../services/api/endpoints";
import { VoiceErrorCode, createVoiceError, toVoiceError } from "./voiceErrors";

const STT_ADAPTER = "whisper";
const STT_TIMEOUT_MS = 9000;
const STT_RETRY_COUNT = 1;

function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => {
        reject(createVoiceError(VoiceErrorCode.sttFailed, "Speech recognition timed out"));
      }, timeoutMs);
    })
  ]);
}

async function retry(fn, retries) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

async function transcribeWithMock() {
  return "Tell me a story about a brave astronaut.";
}

async function transcribeWithWhisper({ uri, mimeType, onPartial }) {
  try {
    const formData = new FormData();
    formData.append("audio", {
      uri,
      name: "voice-input.m4a",
      type: mimeType || "audio/m4a"
    });
    onPartial?.("Transcribing your voice...");
    const response = await withTimeout(
      apiClient.post(endpoints.chatTranscribe, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }),
      STT_TIMEOUT_MS
    );
    return response?.data?.text?.trim() || "";
  } catch (error) {
    if (!error?.response) {
      throw createVoiceError(VoiceErrorCode.networkFailed, "Could not reach speech service", error);
    }
    throw createVoiceError(VoiceErrorCode.sttFailed, "Speech recognition failed", error);
  }
}

export async function speechToText({ uri, mimeType, onPartial } = {}) {
  if (STT_ADAPTER === "mock") {
    return transcribeWithMock();
  }

  try {
    return await retry(
      async (attempt) => {
        if (attempt > 0) {
          onPartial?.("Retrying speech recognition...");
        }
        return transcribeWithWhisper({ uri, mimeType, onPartial });
      },
      STT_RETRY_COUNT
    );
  } catch (error) {
    throw toVoiceError(error, VoiceErrorCode.sttFailed, "Could not convert voice to text");
  }
}

