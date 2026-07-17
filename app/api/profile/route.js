import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { nanoid } from "nanoid";

// GET - Load active user profile, links associated with their Master QR
export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 1. Fetch profile details
  let { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  // 2. Find or create their single Master QR code
  let { data: qr } = await supabase
    .from("qr_codes")
    .select("*")
    .eq("user_id", user.id)
    .eq("type", "multilink")
    .single();

  if (!qr) {
    const { data: newQr, error: createError } = await supabase
      .from("qr_codes")
      .insert({
        user_id: user.id,
        name: "Master QR",
        type: "multilink",
        content: `/p/${user.id}`, // points to public profile route
        mode: "dynamic",
        short_code: nanoid(6),
        active: true
      })
      .select()
      .single();

    if (createError) {
      return NextResponse.json({ error: createError.message }, { status: 500 });
    }
    qr = newQr;
  }

  // 3. Fetch custom links connected to this Master QR code
  const { data: links, error: linksError } = await supabase
    .from("qr_links")
    .select("*")
    .eq("qr_id", qr.id)
    .order("sort_order", { ascending: true });

  if (linksError) {
    return NextResponse.json({ error: linksError.message }, { status: 500 });
  }

  return NextResponse.json({ profile, qr, links });
}

// PATCH - Update profile fields (name, bio, theme, email)
export async function PATCH(request) {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, bio, theme, email } = await request.json();
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (theme !== undefined) updateData.theme = theme;
    if (email !== undefined) updateData.email = email;
    updateData.updated_at = new Date().toISOString();

    const { data: profile, error } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(profile);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
