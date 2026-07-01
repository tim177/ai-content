import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { validateGenerationInput } from "@/lib/validate";
import { buildPrompt } from "@/lib/ai";
import { connectDB } from "@/lib/db";
import Content from "@/models/Content";

export async function POST(req) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const result = validateGenerationInput(body);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

  const output = (body.output || "").toString().trim();
  if (!output) {
    return NextResponse.json(
      { error: "Nothing to save — generate content first." },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const item = await Content.create({
      user,
      ...result.data,
      prompt: buildPrompt(result.data),
      output,
    });
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    console.error("[save]", err);
    return NextResponse.json({ error: "Failed to save content." }, { status: 500 });
  }
}
