import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST - Add new custom link connected to the Master QR code
export async function POST(request) {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { label, url, sort_order } = await request.json();

    if (!label || !url) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find their Master QR code ID to connect
    const { data: qr, error: qrError } = await supabase
      .from("qr_codes")
      .select("id")
      .eq("user_id", user.id)
      .eq("type", "multilink")
      .single();

    if (qrError || !qr) {
      return NextResponse.json({ error: "Master QR not found. Please reload dashboard." }, { status: 404 });
    }

    const { data: link, error } = await supabase
      .from("qr_links")
      .insert({
        qr_id: qr.id,
        label,
        url,
        sort_order: sort_order || 0
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(link);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

// DELETE - Remove link from qr_links
export async function DELETE(request) {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const linkId = searchParams.get("id");

    if (!linkId) {
      return NextResponse.json({ error: "Missing link ID" }, { status: 400 });
    }

    // Verify ownership of parent QR code record
    const { error } = await supabase
      .from("qr_links")
      .delete()
      .eq("id", linkId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
