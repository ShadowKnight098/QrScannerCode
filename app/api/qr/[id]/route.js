import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ error: "Obsolete endpoint" }, { status: 404 });
}
