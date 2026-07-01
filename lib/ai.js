import OpenAI from "openai";
import { CONTENT_TYPES, TONES } from "./options.js";

const labelFor = (list, value) =>
  list.find((item) => item.value === value)?.label || value;

export function buildPrompt({ contentType, topic, tone }) {
  const typeLabel = labelFor(CONTENT_TYPES, contentType);
  const toneLabel = labelFor(TONES, tone);
  return [
    "You are an expert content writer.",
    `Write a ${typeLabel.toLowerCase()} about: "${topic}".`,
    `Tone: ${toneLabel.toLowerCase()}.`,
    "Format the response in clean Markdown (use headings, bold, and lists where helpful).",
    "Keep it concise, engaging, and ready to publish.",
    "Return only the content — no preamble or explanation.",
  ].join("\n");
}

let openaiClient;
function getOpenAI() {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

async function openAIStream(prompt) {
  const completion = await getOpenAI().chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 600,
    stream: true,
  });

  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of completion) {
          const text = chunk.choices?.[0]?.delta?.content || "";
          if (text) controller.enqueue(encoder.encode(text));
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

function mockContent({ contentType, topic, tone }) {
  const typeLabel = labelFor(CONTENT_TYPES, contentType);
  const toneLabel = labelFor(TONES, tone).toLowerCase();
  return (
    `## ${typeLabel}: ${topic}\n\n` +
    `**${topic}** is more relevant today than ever. Here is a ${toneLabel} take you can publish right away.\n\n` +
    `- A clear, ${toneLabel} angle on ${topic}\n` +
    `- A practical example your audience will relate to\n` +
    `- A memorable closing thought\n\n` +
    "> _Mock content generated locally — set `OPENAI_API_KEY` to use the real model._"
  );
}

function mockStream(params) {
  const tokens = mockContent(params).match(/\S+\s*/g) || [];
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      for (const token of tokens) {
        controller.enqueue(encoder.encode(token));
        await new Promise((r) => setTimeout(r, 25));
      }
      controller.close();
    },
  });
}

export async function generateStream(params) {
  if (!process.env.OPENAI_API_KEY) {
    return { stream: mockStream(params), provider: "mock" };
  }
  return { stream: await openAIStream(buildPrompt(params)), provider: "openai" };
}
