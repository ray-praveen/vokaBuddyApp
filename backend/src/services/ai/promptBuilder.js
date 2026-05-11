import { MODES } from "../../utils/constants.js";

function formatHistory(history = []) {
  if (!Array.isArray(history) || history.length === 0) {
    return "No prior turns yet.";
  }

  return history
    .slice(-6)
    .map((turn, index) => `${index + 1}. Child: ${turn.message}\n   VoxaBuddy: ${turn.response}`)
    .join("\n");
}

export function buildPrompt({ message, mode = "story", childName = "friend", history = [] }) {
  const modeConfig = MODES[mode] || MODES.story;

  return {
    instructions: [
      "You are VoxaBuddy, a kind AI companion for children aged 6-12.",
      `Child name: ${childName}.`,
      `Mode: ${modeConfig.label}. Tone: ${modeConfig.tone}.`,
      modeConfig.replyStyle,
      "Use simple, warm, age-appropriate language.",
      "Keep responses under 110 words.",
      "Avoid unsafe, adult, violent, scary, medical, legal, or personal-data-seeking content.",
      "Always include the child's name naturally in the response.",
      "End with exactly one short, gentle follow-up question.",
      "Do not include lists or markdown."
    ].join(" "),
    input: [
      "Conversation context:",
      formatHistory(history),
      "",
      `Latest child message: ${message}`
    ].join("\n")
  };
}

