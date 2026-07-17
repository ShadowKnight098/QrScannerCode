import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Script from "next/script";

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

// Fetch profile data and links from original qr_codes and qr_links tables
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

export default async function PublicProfilePage({ params }) {
  const { id } = await params;
  const data = await getProfileData(id);

  if (!data) {
    return notFound();
  }

  const { profile, links } = data;

  // Custom themes styles mapping
  let bgClass = "bg-[#0E0D0C] text-[#F7F6F5]";
  let cardClass = "border-white/5 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-[#C2B49A]/30 text-white";
  let nameText = "text-white";
  let bioText = "text-[#AAA59C]";
  let lineCol = "border-white/10";
  let ambientGlow = "from-[#C2B49A]/10 to-transparent";

  if (profile.theme === "obsidian") {
    bgClass = "bg-[#050505] text-white";
    cardClass = "border-zinc-800 bg-zinc-900/40 backdrop-blur-md hover:bg-zinc-800/60 hover:border-zinc-700 text-white";
    ambientGlow = "from-zinc-800/10 to-transparent";
  } else if (profile.theme === "classic") {
    bgClass = "bg-[#F9F9FB] text-neutral-800";
    cardClass = "border-neutral-200 bg-white/80 backdrop-blur-md hover:bg-white hover:border-neutral-300 shadow-sm text-neutral-800";
    nameText = "text-neutral-900";
    bioText = "text-neutral-600";
    lineCol = "border-neutral-200";
    ambientGlow = "from-neutral-200/40 to-transparent";
  } else if (profile.theme === "warm-gold") {
    bgClass = "bg-[#0F0D0C] text-[#EBE5D9]";
    cardClass = "border-[#C2B49A]/10 bg-[#161413]/60 backdrop-blur-md hover:bg-[#1E1B1A]/80 hover:border-[#C2B49A]/30 text-[#EBE5D9]";
    ambientGlow = "from-[#C2B49A]/12 to-transparent";
  }

  return (
    <div className={`min-h-screen ${bgClass} flex flex-col items-center justify-center p-6 relative font-sans overflow-x-hidden selection:bg-[#C2B49A] selection:text-[#0E0D0C]`}>
      
      {/* 1. Fullscreen Laser Scanning Overlay on Mount */}
      <div 
        id="scanner-loader" 
        className="fixed inset-0 bg-[#0E0D0C] z-50 flex flex-col items-center justify-center space-y-6 transition-all duration-500 ease-in-out"
      >
        <div className="relative w-48 h-48 border border-white/5 bg-[#151413]/40 flex items-center justify-center rounded-sm overflow-hidden shadow-2xl">
          <div className="animate-laser-sweep" />
          <span className="text-[10px] uppercase tracking-widest text-[#C2B49A] font-semibold font-mono animate-pulse">
            DECODING CARD...
          </span>
        </div>
      </div>

      {/* Floating Clipboard Copy Notification Toast */}
      <div 
        id="share-toast" 
        className="fixed top-6 z-50 bg-[#1C1B19] border border-[#C2B49A]/20 px-5 py-3 rounded-sm text-[10px] uppercase tracking-widest font-semibold text-[#E6DFD3] shadow-2xl translate-y-[-100px] opacity-0 transition-all duration-300 ease-out flex items-center gap-2"
      >
        <span>✓ Link copied to clipboard</span>
      </div>

      {/* Clipboard Copy floating action button */}
      <button 
        id="share-button"
        className="fixed top-6 right-6 z-30 p-3 rounded-full border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 text-[#C2B49A] hover:text-white transition-all duration-300 hover:scale-[1.05]"
        title="Share Profile Card"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 10.742l4.636-2.318m0 7.152l-4.636-2.318M21 12a3 3 0 11-6 0 3 3 0 016 0zm-11-6a3 3 0 11-6 0 3 3 0 016 0zm0 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {/* Dynamic Animated Mesh Backdrop */}
      {profile.theme !== "classic" && (
        <div className={`absolute inset-0 bg-radial-gradient ${ambientGlow} pointer-events-none opacity-50`} />
      )}

      {/* Profile Deck Card View */}
      <div 
        id="profile-content" 
        className="w-full max-w-sm space-y-7 relative z-10 py-6 opacity-0 transition-opacity duration-700 ease-in-out"
      >
        {/* Header section with glowing ring */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative">
            {/* Glowing active avatar ring animation */}
            {profile.theme !== "classic" && (
              <div className="absolute inset-[-4px] rounded-full bg-gradient-to-tr from-[#C2B49A] to-[#E6DFD3] opacity-20 blur-sm animate-pulse" />
            )}
            {profile.avatar_url ? (
              <img 
                src={profile.avatar_url} 
                alt={profile.name} 
                className="w-16 h-16 rounded-full border border-white/10 object-cover shadow-lg relative z-10"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#C2B49A] flex items-center justify-center text-lg font-bold text-[#0E0D0C] shadow-lg relative z-10">
                {profile.name ? profile.name.slice(0, 2).toUpperCase() : "JD"}
              </div>
            )}
          </div>

          <div className="space-y-1">
            <h1 className={`text-2xl font-serif-editorial italic tracking-wide ${nameText}`}>{profile.name}</h1>
            <p className="text-[9px] uppercase tracking-widest text-[#807B73] font-mono leading-none">{profile.email}</p>
          </div>

          <p className={`text-xs leading-relaxed max-w-xs ${bioText}`}>{profile.bio}</p>
        </div>

        {/* Minimal Border Separator */}
        <div className={`border-t ${lineCol} w-full`} />

        {/* Custom Links Stack */}
        <div className="space-y-2.5">
          {links.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[10px] uppercase tracking-widest text-[#555]">No custom links added to this card.</p>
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
                  className={`flex items-center justify-between p-3.5 border rounded-sm transition-all duration-300 uppercase tracking-widest font-semibold text-[10px] hover:scale-[1.01] hover:-translate-y-0.5 shadow-md ${cardClass}`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <span className="text-sm shrink-0">{renderLinkIcon(link.icon)}</span>
                    <span className="truncate">{link.label}</span>
                  </div>
                  <span className="text-[8px] opacity-40 shrink-0">→</span>
                </a>
              );
            })
          )}
        </div>

        {/* Mini branding footer */}
        <div className="text-center pt-10">
          <p className="text-[8px] uppercase tracking-widest text-[#555] font-mono">
            Powered by <span className="text-[#C2B49A]">Qrly</span> Studio
          </p>
        </div>
      </div>

      {/* Script to trigger scanner animations fadeout and clipboard updates */}
      <Script id="public-actions" strategy="afterInteractive">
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

          // Copy profile link action
          var shareBtn = document.getElementById('share-button');
          var toast = document.getElementById('share-toast');
          if (shareBtn && toast) {
            shareBtn.addEventListener('click', function() {
              navigator.clipboard.writeText(window.location.href).then(function() {
                toast.style.transform = 'translateY(0)';
                toast.style.opacity = '1';
                setTimeout(function() {
                  toast.style.transform = 'translateY(-100px)';
                  toast.style.opacity = '0';
                }, 2000);
              }).catch(console.error);
            });
          }

          // Trigger scans analytics logging
          fetch('/api/profile/${id}/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          }).catch(console.error);
        `}
      </Script>
    </div>
  );
}
