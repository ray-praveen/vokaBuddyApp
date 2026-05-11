import { useEffect, useState } from "react";
import { sendChatMessage } from "../../../services/chat.service";
import { useUserStore } from "../../../store";
import { speechToText } from "../services/speechToText";
import { speakText } from "../services/textToSpeech";
import { captureVoiceSample } from "../services/voiceCapture";
import { VoiceErrorCode } from "../services/voiceErrors";

const FALLBACK_PROMPTS = {
  bedtime: "Tell a calm bedtime story with a friendly moon.",
  story: "Tell me a fun adventure story.",
  study: "Teach me one fun science fact with a simple example."
};

function getFallbackPrompt(mode, childName) {
  const basePrompt = FALLBACK_PROMPTS[mode] || FALLBACK_PROMPTS.story;
  return `${basePrompt} My name is ${childName || "Explorer"}.`;
}

export function useVoice() {
  const [state, setState] = useState("idle");
  const [transcript, setTranscript] = useState("");
  const [partialTranscript, setPartialTranscript] = useState("");
  const [waveformLevels, setWaveformLevels] = useState([]);
  const [reply, setReply] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [storageMode, setStorageMode] = useState("database");
  const [inputMode, setInputMode] = useState("voice");
  const [voiceErrorCode, setVoiceErrorCode] = useState("");
  const [premiumRequired, setPremiumRequired] = useState(false);
  const [usageInfo, setUsageInfo] = useState(null);
  const childName = useUserStore((store) => store.childName) || "Explorer";
  const preferredMode = useUserStore((store) => store.preferredMode);
  const voiceOutputEnabled = useUserStore((store) => store.voiceOutputEnabled);

  useEffect(() => {
    setSessionId("");
    setTranscript("");
    setPartialTranscript("");
    setWaveformLevels([]);
    setReply("");
    setStorageMode("database");
    setInputMode("voice");
    setVoiceErrorCode("");
    setPremiumRequired(false);
    setUsageInfo(null);
    setState("idle");
  }, [preferredMode]);

  function appendWaveLevel(level) {
    setWaveformLevels((current) => [...current.slice(-23), level]);
  }

  function resolveVoiceErrorMessage(error) {
    switch (error?.code) {
      case VoiceErrorCode.permissionDenied:
        return "Microphone permission is required for live voice input.";
      case VoiceErrorCode.recordingFailed:
        return "Voice recording failed. Using text fallback.";
      case VoiceErrorCode.networkFailed:
        return "Could not reach speech service. Using text fallback.";
      case VoiceErrorCode.sttFailed:
        return "Could not understand voice clearly. Using text fallback.";
      case VoiceErrorCode.ttsFailed:
        return "Voice playback failed, but your reply is ready.";
      default:
        return "Voice input failed. Using text fallback.";
    }
  }

  async function resolveInputText(overrideMessage = "") {
    const typed = overrideMessage?.trim();
    if (typed) {
      return { code: "", mode: "voice", text: typed };
    }

    try {
      const sample = await captureVoiceSample({
        onLevel: appendWaveLevel,
        onPartial: setPartialTranscript
      });
      setState("processing");
      const speechText = await speechToText({
        uri: sample.uri,
        mimeType: sample.mimeType,
        onPartial: setPartialTranscript
      });
      if (speechText?.trim()) {
        return { code: "", mode: "voice", text: speechText };
      }
    } catch (voiceInputError) {
      return {
        code: voiceInputError?.code || VoiceErrorCode.unknown,
        mode: "text-fallback",
        text: getFallbackPrompt(preferredMode, childName)
      };
    }

    return {
      code: VoiceErrorCode.sttFailed,
      mode: "text-fallback",
      text: getFallbackPrompt(preferredMode, childName)
    };
  }

  async function startConversation(overrideMessage = "") {
    if (state !== "idle") {
      return;
    }

    try {
      setState("listening");
      setReply("");
      setTranscript("");
      setPartialTranscript("");
      setWaveformLevels([]);
      setVoiceErrorCode("");
      setPremiumRequired(false);
      const input = await resolveInputText(overrideMessage);
      const text = input.text?.trim() || getFallbackPrompt(preferredMode, childName);
      setInputMode(input.mode);
      if (input.code) {
        setVoiceErrorCode(input.code);
        setPartialTranscript(resolveVoiceErrorMessage({ code: input.code }));
      }
      setTranscript(text);
      setState("processing");

      let data;
      try {
        data = await sendChatMessage({
          message: text,
          mode: preferredMode,
          childName,
          sessionId
        });
      } catch (error) {
        setState("idle");
        if (!error?.response) {
          setReply("I couldn't reach the server. Please check if backend is running.");
          return;
        }
        if (error?.response?.status === 401) {
          setReply("Your session expired. Please login again.");
          return;
        }
        if (error?.response?.status === 402 || error?.response?.data?.code === "PREMIUM_REQUIRED") {
          setPremiumRequired(true);
          setReply(error?.response?.data?.error || "Daily limit reached. Upgrade to Premium.");
          return;
        }
        setReply(error?.response?.data?.error || "I had trouble thinking. Please try again.");
        return;
      }

      setReply(data.reply);
      setStorageMode(data.storage || "database");
      setSessionId(data.sessionId || sessionId);
      setUsageInfo(data.subscription || null);
      setPartialTranscript("");
      setState("speaking");
      if (voiceOutputEnabled) {
        try {
          speakText(data.reply, {
            onDone: () => setState("idle"),
            onError: () => setState("idle")
          });
        } catch (speechError) {
          setState("idle");
          setVoiceErrorCode(VoiceErrorCode.ttsFailed);
          setReply(`${data.reply}\n\n(Voice playback failed. Please try again.)`);
        }
      } else {
        setState("idle");
      }
    } catch (error) {
      setState("processing");
      setInputMode("text-fallback");
      const fallbackText = getFallbackPrompt(preferredMode, childName);
      setTranscript(fallbackText);
      setVoiceErrorCode(error?.code || VoiceErrorCode.unknown);
      setPartialTranscript(resolveVoiceErrorMessage(error));
      try {
        const data = await sendChatMessage({
          message: fallbackText,
          mode: preferredMode,
          childName,
          sessionId
        });
        setReply(data.reply);
        setStorageMode(data.storage || "database");
        setSessionId(data.sessionId || sessionId);
      } catch (chatError) {
        if (chatError?.response?.status === 402 || chatError?.response?.data?.code === "PREMIUM_REQUIRED") {
          setPremiumRequired(true);
          setReply(chatError?.response?.data?.error || "Daily limit reached. Upgrade to Premium.");
        } else {
          setReply("I couldn't reach the server. Please check if backend is running.");
        }
      } finally {
        setState("idle");
      }
    }
  }

  return {
    state,
    transcript,
    partialTranscript,
    waveformLevels,
    reply,
    sessionId,
    storageMode,
    inputMode,
    voiceErrorCode,
    premiumRequired,
    usageInfo,
    preferredMode,
    startConversation
  };
}

