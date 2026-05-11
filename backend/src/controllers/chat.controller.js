import { createChatReply } from "../services/chat.service.js";
import { transcribeAudioBuffer } from "../services/ai/transcription.service.js";

export async function chat(req, res, next) {
  try {
    const result = await createChatReply({
      userId: req.user?.id,
      ...req.body
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function transcribe(req, res, next) {
  try {
    const text = await transcribeAudioBuffer({
      buffer: req.file?.buffer,
      mimetype: req.file?.mimetype
    });
    res.json({ text });
  } catch (error) {
    next(error);
  }
}

