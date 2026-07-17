import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET - Active user profile scans telemetry from qr_scans
export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Find their Master QR code ID
  const { data: qr, error: qrError } = await supabase
    .from("qr_codes")
    .select("id")
    .eq("user_id", user.id)
    .eq("type", "multilink")
    .single();

  if (qrError || !qr) {
    return NextResponse.json({
      totalScans: 0,
      todayScans: 0,
      timeline: [],
      devices: [],
      operatingSystems: [],
      recentScans: []
    });
  }

  // Fetch all scans related to this QR
  const { data: scans, error: scansError } = await supabase
    .from("qr_scans")
    .select("*")
    .eq("qr_id", qr.id)
    .order("scanned_at", { ascending: false });

  if (scansError) {
    return NextResponse.json({ error: scansError.message }, { status: 500 });
  }

  const now = new Date();

  // Process data: timeline (last 7 days)
  const timelineMap = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    timelineMap[dateStr] = 0;
  }
  scans.forEach((scan) => {
    const dateStr = new Date(scan.scanned_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    if (timelineMap[dateStr] !== undefined) {
      timelineMap[dateStr]++;
    }
  });
  const timeline = Object.entries(timelineMap).map(([date, count]) => ({
    date,
    scans: count,
  }));

  // Process data: devices
  const deviceCounts = { Mobile: 0, Desktop: 0, Tablet: 0 };
  scans.forEach((scan) => {
    const dev = scan.device || "Desktop";
    if (deviceCounts[dev] !== undefined) {
      deviceCounts[dev]++;
    } else {
      deviceCounts["Desktop"]++;
    }
  });
  const totalScans = scans.length || 1;
  const devices = Object.entries(deviceCounts).map(([name, value]) => ({
    name,
    value: Math.round((value / totalScans) * 100),
    color: name === "Mobile" ? "#C2B49A" : name === "Desktop" ? "#807B73" : "#3D3934",
  }));

  // Process data: OS
  const osCounts = {};
  scans.forEach((scan) => {
    const osName = scan.os || "Other";
    osCounts[osName] = (osCounts[osName] || 0) + 1;
  });
  const operatingSystems = Object.entries(osCounts)
    .map(([os, count]) => ({ os, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Process data: recent logs
  const recentScans = scans.slice(0, 10).map((scan) => ({
    time: formatTimeAgo(new Date(scan.scanned_at)),
    device: scan.device === "Mobile" ? "📱 Mobile" : "🖥️ Desktop",
    os: scan.os || "Unknown",
    country: scan.country || "Unknown",
  }));

  return NextResponse.json({
    totalScans: scans.length,
    todayScans: scans.filter(s => new Date(s.scanned_at).toDateString() === now.toDateString()).length,
    timeline,
    devices,
    operatingSystems,
    recentScans,
  });
}

function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
