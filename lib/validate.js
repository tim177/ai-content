import { CONTENT_TYPE_VALUES, TONE_VALUES } from "./options.js";

const MAX_TOPIC_LEN = 300;

export function validateGenerationInput(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body is required." };
  }

  const contentType = (body.contentType || "").toString();
  const topic = (body.topic || "").toString().trim();
  const tone = (body.tone || "").toString();

  if (!topic) return { ok: false, error: "Topic / keyword is required." };
  if (topic.length > MAX_TOPIC_LEN) {
    return { ok: false, error: `Topic must be ${MAX_TOPIC_LEN} characters or fewer.` };
  }
  if (!CONTENT_TYPE_VALUES.includes(contentType)) {
    return { ok: false, error: "Invalid content type." };
  }
  if (!TONE_VALUES.includes(tone)) {
    return { ok: false, error: "Invalid tone." };
  }

  return { ok: true, data: { contentType, topic, tone } };
}
