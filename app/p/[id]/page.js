import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Script from "next/script";

async function getProfileData(id) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (!profile) return null;

  // Find their Master QR code record
  const { data: qr } = await supabase
    .from("qr_codes")
    .select("id")
    .eq("user_id", id)
    .eq("type", "multilink")
    .single();

  let links = [];
  if (qr) {
    const { data: qrLinks } = await supabase
      .from("qr_links")
      .select("*")
      .eq("qr_id", qr.id)
      .order("sort_order", { ascending: true });
    links = qrLinks || [];
  }

  return { profile, links };
}

// Icon mapper helper
function renderLinkIcon(iconName) {
  switch (iconName?.toLowerCase()) {
    case "instagram": return "📸";
    case "twitter": return "🐦";
    case "linkedin": return "💼";
    case "github": return "💻";
    case "whatsapp": return "💬";
    case "upi": return "💳";
    case "phone": return "📞";
    case "email": return "📧";
    default: return "🌐";
  }
}

export default async function PublicProfilePage({ params }) {
  const { id } = await params;
  const data = await getProfileData(id);

  if (!data) {
    return notFound();
  }

  const { profile, links } = data;

  // Custom themes styles mapping
  let bgClass = "bg-[#0E0D0C] text-[#F7F6F5]";
  let cardClass = "border-[#2A2825] bg-[#151413]/40 hover:border-[#3D3934]";
  let nameText = "text-white";
  let bioText = "text-[#AAA59C]";
  let lineCol = "border-[#2A2825]";

  if (profile.theme === "obsidian") {
    bgClass = "bg-[#050505] text-white";
    cardClass = "border-zinc-800 bg-zinc-900/30 hover:border-zinc-700";
  } else if (profile.theme === "classic") {
    bgClass = "bg-[#F9F9FB] text-neutral-800";
    cardClass = "border-neutral-200 bg-white hover:border-neutral-300 shadow-sm";
    nameText = "text-neutral-900";
    bioText = "text-neutral-600";
    lineCol = "border-neutral-200";
  } else if (profile.theme === "warm-gold") {
    bgClass = "bg-[#0F0D0C] text-[#EBE5D9]";
    cardClass = "border-[#C2B49A]/20 bg-[#161413] hover:border-[#C2B49A]/40";
  }

  return (
    <div className={`min-h-screen ${bgClass} flex flex-col items-center justify-center p-6 relative font-sans overflow-x-hidden`}>
      
      {/* 1. Fullscreen Scanning Laser Animation Overlay */}
      <div 
        id="scanner-loader" 
        className="fixed inset-0 bg-[#0E0D0C] z-50 flex flex-col items-center justify-center space-y-6 transition-all duration-500 ease-in-out"
      >
        <div className="relative w-48 h-48 border border-[#2A2825] bg-[#151413]/20 flex items-center justify-center rounded-sm overflow-hidden">
          <div className="animate-laser-sweep" />
          <span className="text-[10px] uppercase tracking-widest text-[#C2B49A] font-semibold font-mono animate-pulse">
            DECODING CODE...
          </span>
        </div>
      </div>

      {/* Background ambient warmth */}
      {profile.theme !== "classic" && (
        <div className="absolute inset-0 bg-radial-gradient from-[#C2B49A]/5 to-transparent pointer-events-none opacity-40" />
      )}

      {/* Main Profile Card Content */}
      <div 
        id="profile-content" 
        className="w-full max-w-md space-y-6 relative z-10 py-8 opacity-0 transition-opacity duration-700 ease-in-out"
      >
        {/* Header (Simplified text complexity) */}
        <div className="flex flex-col items-center text-center space-y-4">
          {profile.avatar_url ? (
            <img 
              src={profile.avatar_url} 
              alt={profile.name} 
              className="w-16 h-16 rounded-full border border-[#2A2825] object-cover shadow-md"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#C2B49A] flex items-center justify-center text-lg font-bold text-[#0E0D0C] shadow-md">
              {profile.name ? profile.name.slice(0, 2).toUpperCase() : "JD"}
            </div>
          )}

          <div className="space-y-1">
            <h1 className={`text-2xl font-serif-editorial italic ${nameText}`}>{profile.name}</h1>
            <p className="text-[10px] tracking-wider text-[#807B73] font-mono">{profile.email}</p>
          </div>

          <p className={`text-xs max-w-xs ${bioText}`}>{profile.bio}</p>
        </div>

        {/* Minimal Separator Line */}
        <div className={`border-t ${lineCol} w-full my-4`} />

        {/* Links Stack */}
        <div className="space-y-2.5">
          {links.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-[10px] uppercase tracking-widest text-[#555]">No custom links posted yet.</p>
            </div>
          ) : (
            links.map((link) => {
              let targetUrl = link.url;
              if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://") && !targetUrl.startsWith("mailto:") && !targetUrl.startsWith("tel:") && !targetUrl.startsWith("upi:")) {
                targetUrl = `https://${targetUrl}`;
              }
              return (
                <a
                  key={link.id}
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-3.5 p-3.5 border rounded-sm transition-all duration-300 uppercase tracking-widest font-semibold text-[10px] ${cardClass}`}
                >
                  <span className="text-base shrink-0">{renderLinkIcon(link.icon)}</span>
                  <span className="flex-1 truncate">{link.label}</span>
                  <span className="text-[8px] opacity-40">→</span>
                </a>
              );
            })
          )}
        </div>
      </div>

      {/* Client-side script to handle scanner animations fadeout */}
      <Script id="decode-anim" strategy="afterInteractive">
        {`
          setTimeout(function() {
            var loader = document.getElementById('scanner-loader');
            var content = document.getElementById('profile-content');
            if (loader) {
              loader.style.opacity = '0';
              setTimeout(function() { loader.style.display = 'none'; }, 500);
            }
            if (content) {
              content.style.opacity = '1';
            }
          }, 1200);

          // Trigger anonymous scans telemetry logging
          fetch('/api/profile/${id}/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          }).catch(console.error);
        `}
      </Script>
    </div>
  );
}
