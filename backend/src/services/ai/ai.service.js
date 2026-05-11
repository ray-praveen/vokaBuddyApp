import { env } from "../../config/env.js";
import { openai } from "../../integrations/openai.js";
import { FALLBACK_REPLY, MODES } from "../../utils/constants.js";
import { buildPrompt } from "./promptBuilder.js";
import { cleanReply, isUnsafeInput } from "./safetyFilter.js";

function getModeFallback(mode) {
  return (MODES[mode] || MODES.story).fallbackReply || FALLBACK_REPLY;
}

export async function generateKidSafeReply({ message, mode, childName, history = [] }) {
  const modeFallback = getModeFallback(mode);

  if (isUnsafeInput(message)) {
    return "That topic is not safe for kids. Let's choose a fun and kind idea instead. What should our next adventure be?";
  }

  if (!openai) {
    return `Once upon a time, ${childName || "friend"}, a tiny star found a brave idea. ${modeFallback}`;
  }

  try {
    const prompt = buildPrompt({ message, mode, childName, history });
    const response = await openai.responses.create({
      model: env.openaiModel,
      instructions: prompt.instructions,
      input: prompt.input,
      max_output_tokens: 220
    });

    return cleanReply(response.output_text || modeFallback);
  } catch (error) {
    return modeFallback;
  }
}

