import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { validateGenerationInput } from "@/lib/validate";
import { generateStream } from "@/lib/ai";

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

  try {
    const { stream, provider } = await generateStream(result.data);
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Provider": provider,
      },
    });
  } catch (err) {
    console.error("[generate]", err);
    return NextResponse.json(
      { error: "Content generation failed. Please try again." },
      { status: 502 }
    );
  }
}
