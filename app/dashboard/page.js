"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { QRCodeSVG } from "qrcode.react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, PieChart, Pie, Cell } from "recharts";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getLinkIcon } from "@/lib/icons";

// Preset icon symbols
const LINK_ICONS = [
  { id: "website", icon: "🌐", label: "Website" },
  { id: "instagram", icon: "📸", label: "Instagram" },
  { id: "linkedin", icon: "💼", label: "LinkedIn" },
  { id: "github", icon: "💻", label: "GitHub" },
  { id: "whatsapp", icon: "💬", label: "WhatsApp" },
  { id: "upi", icon: "💳", label: "UPI Pay" },
  { id: "phone", icon: "📞", label: "Phone" },
  { id: "email", icon: "📧", label: "EmailCompose" },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1C1B19] border border-[#2A2825] rounded-sm px-3 py-2 text-[10px] uppercase tracking-widest shadow-xl">
      <p className="text-[#807B73] mb-0.5">{label}</p>
      <p className="text-white font-semibold">{payload[0].value} scans</p>
    </div>
  );
}

export default function MasterDashboardPage() {
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState(""); // resolved client-side only

  // Profile forms fields
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editTheme, setEditTheme] = useState("champagne");
  const [savingProfile, setSavingProfile] = useState(false);

  // New Link forms fields
  const [linkLabel, setLinkLabel] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkIcon, setLinkIcon] = useState("website");
  const [addingLink, setAddingLink] = useState(false);

  const [downloading, setDownloading] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false); // collapsed by default on mobile
  const qrRef = useRef(null);

  const supabase = createClient();
  const router = useRouter();

  async function loadData() {
    try {
      // 1. Fetch profiles and links
      const resProfile = await fetch("/api/profile");
      if (resProfile.ok) {
        const data = await resProfile.json();
        setProfile(data.profile);
        setLinks(data.links);
        setEditName(data.profile.name || "");
        setEditBio(data.profile.bio || "");
        setEditEmail(data.profile.email || "");
        setEditTheme(data.profile.theme || "champagne");
      }

      // 2. Fetch scans metrics
      const resStats = await fetch("/api/profile/scans");
      if (resStats.ok) {
        const statsData = await resStats.json();
        setStats(statsData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Resolve window.location.origin only on the client, after mount.
  // Reading window during render crashes SSR since this is still
  // server-rendered on first pass despite "use client".
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const handleDownload = async (format) => {
    if (!qrRef.current) return;
    setDownloading(format);

    // Simulate loading "preparing asset" animation for 1 second
    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      const svgEl = qrRef.current.querySelector("svg");
      if (!svgEl) return;

      const svgString = new XMLSerializer().serializeToString(svgEl);
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const URL = window.URL || window.webkitURL || window;
      const blobURL = URL.createObjectURL(svgBlob);

      if (format === "SVG") {
        // SVG Download
        const a = document.createElement("a");
        a.href = blobURL;
        a.download = `qrly-master-${profile?.name || "code"}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        // PNG & PDF Download via HTML Canvas
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = 1024; // High-resolution download
          canvas.height = 1024;
          const context = canvas.getContext("2d");
          context.fillStyle = "#E6DFD3"; // Champagne background
          context.fillRect(0, 0, 1024, 1024);
          context.drawImage(image, 64, 64, 896, 896); // Center the QR with safe margins

          const pngData = canvas.toDataURL("image/png");

          if (format === "PNG") {
            const a = document.createElement("a");
            a.href = pngData;
            a.download = `qrly-master-${profile?.name || "code"}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          } else if (format === "PDF") {
            // Import jsPDF dynamically to ensure small bundle footprint
            import("jspdf").then(({ jsPDF }) => {
              const pdf = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4",
              });
              // Draw a clean layout page
              pdf.setFillColor(14, 13, 12); // Warm Obsidian background
              pdf.rect(0, 0, 210, 297, "F");

              pdf.setTextColor(230, 223, 211); // Champagne text color
              pdf.setFont("Helvetica", "bold");
              pdf.setFontSize(22);
              pdf.text("QRLY STUDIO", 105, 50, { align: "center" });

              pdf.setFont("Helvetica", "normal");
              pdf.setFontSize(10);
              pdf.setTextColor(128, 123, 115);
              pdf.text("MASTER DYNAMIC ASSET PATH", 105, 60, { align: "center" });

              // Place QR image centered on A4 sheet
              pdf.addImage(pngData, "PNG", 55, 80, 100, 100);

              pdf.setFont("Helvetica", "bold");
              pdf.setFontSize(12);
              pdf.setTextColor(230, 223, 211);
              pdf.text(profile?.name || "DESIGNER CODE", 105, 200, { align: "center" });

              pdf.setFont("Helvetica", "normal");
              pdf.setFontSize(9);
              pdf.setTextColor(128, 123, 115);
              pdf.text(`Target URL: ${origin}/p/${profile?.id}`, 105, 210, { align: "center" });

              pdf.save(`qrly-master-${profile?.name || "code"}.pdf`);
            });
          }
        };
        image.src = blobURL;
      }
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setDownloading(null);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, bio: editBio, theme: editTheme, email: editEmail })
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        alert("Studio profile updated successfully!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddLink = async (e) => {
    e.preventDefault();
    setAddingLink(true);
    try {
      const res = await fetch("/api/profile/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: linkLabel, url: linkUrl, icon: linkIcon })
      });
      if (res.ok) {
        const newLink = await res.json();
        setLinks([...links, newLink]);
        setLinkLabel("");
        setLinkUrl("");
        setLinkIcon("website");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingLink(false);
    }
  };

  const handleDeleteLink = async (linkId) => {
    if (!confirm("Remove this custom link from your public profile?")) return;
    try {
      const res = await fetch(`/api/profile/links?id=${linkId}`, { method: "DELETE" });
      if (res.ok) {
        setLinks(links.filter((l) => l.id !== linkId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 lg:p-12 max-w-5xl mx-auto min-h-[400px] flex items-center justify-center">
        <p className="font-serif-editorial text-2xl italic text-[#807B73] animate-pulse">Loading dynamic desk...</p>
      </div>
    );
  }

  const publicProfileUrl = profile && origin ? `${origin}/p/${profile.id}` : "";

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-6xl mx-auto space-y-10 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2825] pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-serif-editorial italic text-white">Master QR Dashboard</h1>
          <p className="text-xs text-[#807B73]">Manage your unified link-in-bio card and download your Master QR.</p>
        </div>
        <a
          href={publicProfileUrl || "#"}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!publicProfileUrl}
          className={`inline-flex items-center justify-center bg-[#E6DFD3] text-[#0E0D0C] text-[10px] uppercase tracking-widest font-semibold px-5 py-2.5 rounded-sm hover:bg-[#F7F6F5] transition-all ${!publicProfileUrl ? "pointer-events-none opacity-50" : ""}`}
        >
          View Public Page ↗
        </a>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">

        {/* Left Side: Builder and Customizers (Col 7) */}
        <div className="lg:col-span-7 space-y-6 md:space-y-8">

          {/* Profile details */}
          <div className="p-4 sm:p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm space-y-4 md:space-y-6">
            <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold border-b border-[#2A2825] pb-2">Profile Card Schema</p>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Full name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-3 text-sm sm:text-xs text-white placeholder:text-[#3D3934] focus:outline-none focus:border-[#C2B49A] transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Public Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    required
                    className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-3 text-sm sm:text-xs text-white placeholder:text-[#3D3934] focus:outline-none focus:border-[#C2B49A] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Bio / Description</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={2}
                  className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-3 text-sm sm:text-xs text-white placeholder:text-[#3D3934] focus:outline-none focus:border-[#C2B49A] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Visual Theme</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "champagne", fg: "#0E0D0C", bg: "#E6DFD3", label: "Champagne" },
                    { id: "obsidian", fg: "#E6DFD3", bg: "#0E0D0C", label: "Obsidian" },
                    { id: "classic", fg: "#151413", bg: "#FFFFFF", label: "Classic" },
                    { id: "warm-gold", fg: "#C2B49A", bg: "#151413", label: "Warm Gold" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setEditTheme(t.id)}
                      className={`flex flex-col items-center gap-1.5 p-2.5 rounded-sm border transition-all ${
                        editTheme === t.id ? "border-[#C2B49A] bg-[#1C1B19]" : "border-[#2A2825] bg-[#151413]/30 hover:border-[#3D3934]"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-sm flex items-center justify-center" style={{ backgroundColor: t.bg }}>
                        <div className="w-3.5 h-3.5 rounded-sm" style={{ backgroundColor: t.fg }} />
                      </div>
                      <span className="text-[8px] uppercase tracking-widest text-[#807B73]">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full sm:w-auto bg-[#E6DFD3] text-[#0E0D0C] text-[10px] uppercase tracking-widest font-semibold px-5 py-3 rounded-sm hover:bg-[#F7F6F5] transition-all disabled:opacity-40"
              >
                {savingProfile ? "Saving Schema..." : "Save Card Schema ✓"}
              </button>
            </form>
          </div>

          {/* Live Card Preview — now visible on mobile too, collapsible to save space */}
          <div className="p-4 sm:p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm space-y-4">
            <button
              type="button"
              onClick={() => setPreviewOpen((v) => !v)}
              className="sm:hidden w-full flex items-center justify-between text-[10px] uppercase tracking-widest text-[#807B73] font-semibold"
            >
              <span>Live Card Preview</span>
              <span className="text-[#C2B49A]">{previewOpen ? "Hide −" : "Show +"}</span>
            </button>
            <p className="hidden sm:block text-[10px] uppercase tracking-widest text-[#807B73] font-semibold w-full border-b border-[#2A2825] pb-2">Live Card Preview</p>

            <div className={`${previewOpen ? "block" : "hidden"} sm:block`}>
              {/* Phone View Container */}
              <div className={`mx-auto max-w-[280px] border rounded-xl p-5 bg-[#0E0D0C] text-[#F7F6F5] space-y-4 shadow-2xl relative overflow-hidden transition-all duration-300 ${
                editTheme === 'obsidian' ? 'bg-[#050505] text-white border-zinc-800' :
                editTheme === 'classic' ? 'bg-[#F9F9FB] text-neutral-800 border-neutral-200' :
                editTheme === 'warm-gold' ? 'bg-[#0F0D0C] text-[#EBE5D9] border-[#C2B49A]/20' : 'bg-[#0E0D0C] text-[#F7F6F5] border-[#2A2825]'
              }`}>
                {/* Pulsing avatar border decoration */}
                <div className="flex flex-col items-center text-center space-y-3 pt-3">
                  <div className="relative">
                    {editTheme !== "classic" && (
                      <div className="absolute inset-[-3px] rounded-full bg-gradient-to-tr from-[#C2B49A] to-[#E6DFD3] opacity-20 blur-sm animate-pulse" />
                    )}
                    <div className="w-12 h-12 rounded-full bg-[#C2B49A] flex items-center justify-center text-xs font-bold text-[#0E0D0C] relative z-10">
                      {editName ? editName.slice(0, 2).toUpperCase() : "JD"}
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <p className={`text-xs font-semibold font-serif-editorial italic ${editTheme === 'classic' ? 'text-neutral-900' : 'text-white'}`}>
                      {editName || "Your Name"}
                    </p>
                    <p className="text-[7px] uppercase tracking-widest text-[#807B73] font-mono leading-none">
                      {editEmail || "your@email.com"}
                    </p>
                  </div>
                  <p className={`text-[9px] max-w-[200px] leading-relaxed ${editTheme === 'classic' ? 'text-neutral-600' : 'text-[#AAA59C]'}`}>
                    {editBio || "Bespoke designer profile. Scan the master code to inspect custom links."}
                  </p>
                </div>

                <div className="border-t w-full" style={{ borderColor: editTheme === 'classic' ? '#E5E7EB' : '#2A2825' }} />

                {/* Render links in preview instantly */}
                <div className="space-y-1.5 pb-2 max-h-[160px] overflow-y-auto pr-1">
                  {links.length === 0 ? (
                    <p className="text-[8px] uppercase tracking-widest text-[#555] text-center py-4">No custom links added yet</p>
                  ) : (
                    links.map((link) => (
                      <div
                        key={link.id}
                        className={`flex items-center justify-between p-2 border rounded-sm text-[8px] uppercase tracking-widest font-semibold transition-all ${
                          editTheme === 'obsidian' ? 'border-zinc-800 bg-zinc-900/40 text-white' :
                          editTheme === 'classic' ? 'border-neutral-200 bg-white shadow-sm text-neutral-800' :
                          editTheme === 'warm-gold' ? 'border-[#C2B49A]/10 bg-[#161413]/60 text-[#EBE5D9]' : 'border-[#2A2825] bg-[#151413]/40 text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-xs shrink-0">{LINK_ICONS.find(i => i.id === link.icon)?.icon || "🌐"}</span>
                          <span className="truncate">{link.label}</span>
                        </div>
                        <span className="text-[6px] opacity-40 shrink-0">→</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Links Customizer Manager */}
          <div className="p-4 sm:p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-[#2A2825] pb-2">
              <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Custom links deck ({links.length})</p>
              <span className="text-[8px] uppercase tracking-widest text-[#555] font-mono">Recommended: 2 to 10 links</span>
            </div>

            {/* Range Guidelines Alert */}
            {links.length < 2 && (
              <div className="text-[10px] text-[#C2B49A]/80 bg-[#C2B49A]/5 border border-[#C2B49A]/15 rounded-sm p-3 font-sans">
                💡 Add at least 2 custom links to optimize your card layout.
              </div>
            )}
            {links.length > 10 && (
              <div className="text-[10px] text-[#C2B49A]/80 bg-[#C2B49A]/5 border border-[#C2B49A]/15 rounded-sm p-3 font-sans">
                ⚠️ Having more than 10 links might make your profile look cluttered.
              </div>
            )}

            {/* Links lists */}
            <div className="space-y-2">
              {links.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-[#2A2825] rounded-sm">
                  <p className="text-[10px] uppercase tracking-widest text-[#555]">No custom links added to this card.</p>
                </div>
              ) : (
                links.map((link) => (
                  <div key={link.id} className="flex items-center justify-between gap-3 p-3.5 border border-[#2A2825] bg-[#151413]/30 rounded-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base shrink-0">{getLinkIcon(link.icon, "w-4 h-4 text-[#C2B49A]")}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white uppercase tracking-wider truncate">{link.label}</p>
                        <p className="text-[9px] text-[#555] font-mono truncate max-w-[160px] sm:max-w-[200px] md:max-w-xs">{link.url}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteLink(link.id)}
                      className="shrink-0 text-[10px] uppercase tracking-widest text-red-400 hover:underline font-semibold py-1"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add new link form */}
            <form onSubmit={handleAddLink} className="border-t border-[#2A2825] pt-6 space-y-4">
              <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Add Custom Link</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-[#807B73] font-semibold">Link Label</label>
                  <input
                    type="text"
                    value={linkLabel}
                    onChange={(e) => setLinkLabel(e.target.value)}
                    placeholder="e.g. My Instagram"
                    required
                    className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-2.5 text-sm sm:text-xs text-white placeholder:text-[#3D3934] focus:outline-none focus:border-[#C2B49A]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-[#807B73] font-semibold">Target Icon</label>
                  <select
                    value={linkIcon}
                    onChange={(e) => setLinkIcon(e.target.value)}
                    className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-2.5 text-sm sm:text-xs text-white focus:outline-none focus:border-[#C2B49A]"
                  >
                    {LINK_ICONS.map((i) => (
                      <option key={i.id} value={i.id} className="bg-[#151413]">{i.icon} {i.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase tracking-widest text-[#807B73] font-semibold">Destination URL / Address</label>
                <input
                  type="text"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="e.g. instagram.com/myusername"
                  required
                  className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-2.5 text-sm sm:text-xs text-white placeholder:text-[#3D3934] focus:outline-none focus:border-[#C2B49A]"
                />
              </div>

              <button
                type="submit"
                disabled={addingLink}
                className="w-full border border-[#2A2825] text-[#807B73] hover:text-white hover:border-[#3D3934] text-[10px] uppercase tracking-widest font-semibold py-2.5 rounded-sm transition-all"
              >
                {addingLink ? "Adding Link..." : "+ Append Link to Card"}
              </button>
            </form>
          </div>

        </div>

        {/* Right Side: QR Code and Telemetry analytics (Col 5) */}
        <div className="lg:col-span-5 space-y-6 md:space-y-8">

          {/* Master QR Card */}
          <div className="p-4 sm:p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm flex flex-col items-center gap-6 text-center">
            <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold w-full">Master QR Asset</p>

            <div ref={qrRef} className="relative p-5 bg-[#E6DFD3] rounded-sm shadow-md overflow-hidden">
              {downloading && (
                <div className="absolute inset-0 bg-[#E6DFD3]/80 z-10 flex items-center justify-center p-3">
                  <div className="animate-laser-sweep" style={{ background: "linear-gradient(90deg, transparent, #0E0D0C, transparent)" }} />
                  <span className="text-[9px] uppercase tracking-widest text-[#0E0D0C] font-semibold font-mono animate-pulse text-center">
                    PREPARING {downloading}...
                  </span>
                </div>
              )}
              <QRCodeSVG
                value={publicProfileUrl || " "}
                size={180}
                bgColor="#E6DFD3"
                fgColor="#0E0D0C"
                level="M"
              />
            </div>

            <div className="space-y-1.5 w-full">
              <p className="text-xs uppercase tracking-wider font-semibold text-white truncate">My Master QR Code</p>
              <p className="text-[10px] text-[#807B73] truncate font-mono">Target: {publicProfileUrl || "resolving..."}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 w-full pt-2 border-t border-[#2A2825]">
              {["PNG", "SVG", "PDF"].map((f) => (
                <button
                  key={f}
                  onClick={() => handleDownload(f)}
                  disabled={downloading !== null || !publicProfileUrl}
                  className="text-[9px] uppercase tracking-widest py-2.5 rounded-sm border border-[#2A2825] text-[#555] hover:border-[#C2B49A] hover:text-white transition-all font-semibold disabled:opacity-40"
                >
                  {downloading === f ? "Exporting" : f}
                </button>
              ))}
            </div>
          </div>

          {/* Quick stats totals */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 sm:p-5 border border-[#2A2825] bg-[#151413]/50 rounded-sm">
              <p className="text-[9px] uppercase tracking-widest text-[#807B73] font-semibold">Total card views</p>
              <p className="text-2xl font-serif-editorial italic text-white mt-2 leading-none">{stats?.totalScans || 0}</p>
            </div>
            <div className="p-4 sm:p-5 border border-[#2A2825] bg-[#151413]/50 rounded-sm">
              <p className="text-[9px] uppercase tracking-widest text-[#807B73] font-semibold">Views logged today</p>
              <p className="text-2xl font-serif-editorial italic text-white mt-2 leading-none">{stats?.todayScans || 0}</p>
            </div>
          </div>

          {/* Sparkline timeline chart */}
          {stats?.timeline && (
            <div className="p-4 sm:p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm space-y-4">
              <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Scans tracking timeline</p>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={stats.timeline} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashboardGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C2B49A" stopOpacity={0.12} />
                      <stop offset="100%" stopColor="#C2B49A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fill: "#555", fontSize: 9 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="scans" stroke="#C2B49A" strokeWidth={1.5} fill="url(#dashboardGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Device breakdowns */}
          {stats?.devices && stats.devices.length > 0 && (
            <div className="p-4 sm:p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm space-y-4">
              <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Scans device breakdown</p>
              <div className="flex items-center justify-around gap-6 flex-wrap">
                <PieChart width={80} height={80}>
                  <Pie data={stats.devices} cx={35} cy={35} innerRadius={22} outerRadius={35} paddingAngle={3} dataKey="value">
                    {stats.devices.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
                <div className="space-y-2 flex-1 min-w-[120px] max-w-[140px]">
                  {stats.devices.map((d) => (
                    <div key={d.name} className="flex items-center justify-between text-[9px] uppercase tracking-widest">
                      <span className="text-[#807B73] font-medium">{d.name}</span>
                      <span className="font-semibold text-white">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}