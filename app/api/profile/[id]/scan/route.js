import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { UAParser } from "ua-parser-js";

export async function POST(request, { params }) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Missing Profile ID" }, { status: 400 });
  }

  // Connect to public Supabase client anonymously
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { cookies: {} }
  );

  // Find user's Master QR code
  const { data: qr, error: qrError } = await supabase
    .from("qr_codes")
    .select("id, short_code")
    .eq("user_id", id)
    .eq("type", "multilink")
    .single();

  if (qrError || !qr) {
    return NextResponse.json({ error: "Master QR not found" }, { status: 404 });
  }

  // Parse User Agent metrics
  const userAgentStr = request.headers.get("user-agent") || "";
  const parser = new UAParser(userAgentStr);
  const result = parser.getResult();

  let device = "Desktop";
  if (result.device.type === "mobile") {
    device = "Mobile";
  } else if (result.device.type === "tablet") {
    device = "Tablet";
  }

  const os = result.os.name || "Other";
  const browser = result.browser.name || "Other";
  const referrer = request.headers.get("referer") || "Direct";
  const country = request.headers.get("x-vercel-ip-country") || "Unknown";

  // Log scan event
  const { error: insertError } = await supabase
    .from("qr_scans")
    .insert({
      qr_id: qr.id,
      short_code: qr.short_code || "",
      device,
      os,
      browser,
      referrer,
      country
    });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
