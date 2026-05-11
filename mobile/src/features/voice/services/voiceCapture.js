import { Audio } from "expo-av";
import { VoiceErrorCode, createVoiceError, toVoiceError } from "./voiceErrors";

const CAPTURE_WINDOW_MS = 3600;

function normalizeMeter(metering) {
  if (typeof metering !== "number") {
    return 0.05;
  }
  const normalized = (metering + 160) / 160;
  return Math.max(0.05, Math.min(1, normalized));
}

function createRecordingOptions() {
  return {
    android: {
      extension: ".m4a",
      outputFormat: Audio.AndroidOutputFormat.MPEG_4,
      audioEncoder: Audio.AndroidAudioEncoder.AAC,
      sampleRate: 44100,
      numberOfChannels: 1,
      bitRate: 128000
    },
    ios: {
      extension: ".m4a",
      audioQuality: Audio.IOSAudioQuality.HIGH,
      sampleRate: 44100,
      numberOfChannels: 1,
      bitRate: 128000,
      linearPCMBitDepth: 16,
      linearPCMIsBigEndian: false,
      linearPCMIsFloat: false
    },
    web: {
      mimeType: "audio/webm"
    },
    isMeteringEnabled: true
  };
}

export async function captureVoiceSample({ onLevel, onPartial, maxDurationMs = CAPTURE_WINDOW_MS } = {}) {
  let recording;
  try {
    const permission = await Audio.requestPermissionsAsync();
    if (!permission?.granted) {
      throw createVoiceError(VoiceErrorCode.permissionDenied, "Microphone permission is required");
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true
    });

    recording = new Audio.Recording();
    await recording.prepareToRecordAsync(createRecordingOptions());
    recording.setProgressUpdateInterval(120);
    recording.setOnRecordingStatusUpdate((status) => {
      if (!status?.canRecord) {
        return;
      }
      onLevel?.(normalizeMeter(status.metering));
      if (status.durationMillis) {
        const seconds = Math.max(1, Math.round(status.durationMillis / 1000));
        onPartial?.(`Listening... ${seconds}s`);
      }
    });

    await recording.startAsync();
    await new Promise((resolve) => setTimeout(resolve, maxDurationMs));
    await recording.stopAndUnloadAsync();

    const uri = recording.getURI();
    if (!uri) {
      throw createVoiceError(VoiceErrorCode.recordingFailed, "Recording did not produce an audio file");
    }

    return {
      durationMs: maxDurationMs,
      mimeType: "audio/m4a",
      uri
    };
  } catch (error) {
    throw toVoiceError(error, VoiceErrorCode.recordingFailed, "Failed to capture audio");
  } finally {
    try {
      recording?.setOnRecordingStatusUpdate(null);
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true
      });
    } catch (modeError) {
      // Ignore cleanup audio mode errors.
    }
  }
}
