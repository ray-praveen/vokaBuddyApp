const blockedTerms = [
  "kill",
  "suicide",
  "adult content",
  "blood",
  "weapon",
  "hate",
  "sex",
  "drugs",
  "self-harm"
];

const hardUnsafePatterns = [/how to (hurt|harm|kill)/i, /(sexual|explicit)\s+(content|scene)/i];

export function isUnsafeInput(message = "") {
  const normalized = message.toLowerCase().trim();
  return blockedTerms.some((term) => normalized.includes(term)) || hardUnsafePatterns.some((pattern) => pattern.test(normalized));
}

export function cleanReply(reply = "") {
  return String(reply || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 900);
}

