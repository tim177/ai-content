import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Content from "@/models/Content";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  try {
    await connectDB();
    const items = await Content.find({ user }).sort({ createdAt: -1 }).limit(50).lean();
    return NextResponse.json({ items });
  } catch (err) {
    console.error("[history]", err);
    return NextResponse.json({ error: "Failed to load history." }, { status: 500 });
  }
}
