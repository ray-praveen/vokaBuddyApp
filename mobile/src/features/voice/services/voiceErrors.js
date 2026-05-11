export const VoiceErrorCode = {
  permissionDenied: "permission_denied",
  recordingFailed: "recording_failed",
  sttFailed: "stt_failed",
  networkFailed: "network_failed",
  ttsFailed: "tts_failed",
  unknown: "unknown"
};

export function createVoiceError(code, message, cause) {
  const error = new Error(message);
  error.code = code || VoiceErrorCode.unknown;
  error.cause = cause;
  return error;
}

export function toVoiceError(error, fallbackCode = VoiceErrorCode.unknown, fallbackMessage = "Something went wrong") {
  if (error?.code) {
    return error;
  }
  return createVoiceError(fallbackCode, error?.message || fallbackMessage, error);
}
