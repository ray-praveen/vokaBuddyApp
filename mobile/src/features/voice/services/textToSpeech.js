import * as Speech from "expo-speech";

export function speakText(text, options = {}) {
  const { onDone, onError } = options;
  Speech.stop();
  Speech.speak(text, {
    language: "en",
    onDone,
    onError,
    pitch: 1.05,
    rate: 0.92
  });
}

export function stopSpeaking() {
  Speech.stop();
}

