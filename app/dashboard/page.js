"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { QRCodeSVG } from "qrcode.react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, PieChart, Pie, Cell } from "recharts";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const qrRef = useRef(null);

  const supabase = createClient();
  const router = useRouter();

  async function loadData() {
    try {
      // 1. Fetch profile
      const resProfile = await fetch("/api/profile");
      if (resProfile.ok) {
        const data = await resProfile.json();
        setProfile(data.profile);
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
        const a = document.createElement("a");
        a.href = blobURL;
        a.download = `qrly-master-${profile?.name || "code"}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = 1024;
          canvas.height = 1024;
          const context = canvas.getContext("2d");
          context.fillStyle = "#E6DFD3";
          context.fillRect(0, 0, 1024, 1024);
          context.drawImage(image, 64, 64, 896, 896);

          const pngData = canvas.toDataURL("image/png");

          if (format === "PNG") {
            const a = document.createElement("a");
            a.href = pngData;
            a.download = `qrly-master-${profile?.name || "code"}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          } else if (format === "PDF") {
            import("jspdf").then(({ jsPDF }) => {
              const pdf = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4",
              });
              pdf.setFillColor(14, 13, 12);
              pdf.rect(0, 0, 210, 297, "F");

              pdf.setTextColor(230, 223, 211);
              pdf.setFont("Helvetica", "bold");
              pdf.setFontSize(22);
              pdf.text("QRLY STUDIO", 105, 50, { align: "center" });

              pdf.setFont("Helvetica", "normal");
              pdf.setFontSize(10);
              pdf.setTextColor(128, 123, 115);
              pdf.text("MASTER DYNAMIC ASSET PATH", 105, 60, { align: "center" });

              pdf.addImage(pngData, "PNG", 55, 80, 100, 100);

              pdf.setFont("Helvetica", "bold");
              pdf.setFontSize(12);
              pdf.setTextColor(230, 223, 211);
              pdf.text(profile?.name || "DESIGNER CODE", 105, 200, { align: "center" });

              pdf.setFont("Helvetica", "normal");
              pdf.setFontSize(9);
              pdf.setTextColor(128, 123, 115);
              pdf.text(`Target URL: ${window.location.origin}/p/${profile?.id}`, 105, 210, { align: "center" });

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

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-5xl mx-auto min-h-[400px] flex items-center justify-center">
        <p className="font-serif-editorial text-xl italic text-[#807B73] animate-pulse">Loading analytics desk...</p>
      </div>
    );
  }

  const publicProfileUrl = profile ? `${window.location.origin}/p/${profile.id}` : "";

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6 md:space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2825] pb-4">
        <div className="space-y-1">
          <h1 className="text-xl md:text-2xl font-serif-editorial italic text-white">Master QR Dashboard</h1>
          <p className="text-[10px] text-[#807B73] uppercase tracking-widest mt-0.5">Manage your dynamic code and track scan telemetry.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/dashboard/profile"
            className="inline-flex items-center justify-center border border-[#2A2825] text-[#807B73] hover:text-white hover:border-[#3D3934] text-[10px] uppercase tracking-widest font-semibold px-5 py-2.5 rounded-sm transition-all"
          >
            Edit Bio Data ⚙
          </Link>
          <a
            href={publicProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center bg-[#E6DFD3] text-[#0E0D0C] text-[10px] uppercase tracking-widest font-semibold px-5 py-2.5 rounded-sm hover:bg-[#F7F6F5] transition-all"
          >
            View Public Page ↗
          </a>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
        
        {/* Left Side: Stats and charts (Col 7) */}
        <div className="lg:col-span-7 space-y-6 order-2 lg:order-1">
          
          {/* Quick stats totals */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 sm:p-5 border border-[#2A2825] bg-[#151413]/50 rounded-sm">
              <p className="text-[9px] uppercase tracking-widest text-[#807B73] font-semibold">Total card views</p>
              <p className="text-2xl font-serif-editorial italic text-white mt-2 leading-none">{stats?.totalScans || 0}</p>
            </div>
            <div className="p-3.5 sm:p-5 border border-[#2A2825] bg-[#151413]/50 rounded-sm">
              <p className="text-[9px] uppercase tracking-widest text-[#807B73] font-semibold">Views logged today</p>
              <p className="text-2xl font-serif-editorial italic text-white mt-2 leading-none">{stats?.todayScans || 0}</p>
            </div>
          </div>

          {/* Sparkline timeline chart */}
          {stats?.timeline && (
            <div className="p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm space-y-4 overflow-hidden">
              <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Scans tracking timeline</p>
              <div className="relative w-full h-[200px]">
                <ResponsiveContainer width="99%" height="100%">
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
            </div>
          )}

          {/* Device breakdowns */}
          {stats?.devices && stats.devices.length > 0 && (
            <div className="p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm space-y-4">
              <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Scans device breakdown</p>
              <div className="flex flex-row flex-wrap sm:flex-nowrap items-center justify-around gap-6">
                <PieChart width={80} height={80}>
                  <Pie data={stats.devices} cx={35} cy={35} innerRadius={22} outerRadius={35} paddingAngle={3} dataKey="value">
                    {stats.devices.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
                <div className="space-y-2 flex-1 max-w-[140px]">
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

        {/* Right Side: QR Code downloads (Col 5) */}
        <div className="lg:col-span-5 space-y-6 order-1 lg:order-2">
          
          {/* Master QR Card */}
          <div className="p-4 sm:p-6 border border-[#2A2825] bg-[#151413]/50 rounded-sm flex flex-col items-center gap-4 sm:gap-6 text-center overflow-hidden">
            <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold w-full">Master QR Asset</p>
            
            <div ref={qrRef} className="relative p-5 bg-[#E6DFD3] rounded-sm shadow-md overflow-hidden">
              {downloading && (
                <div className="absolute inset-0 bg-[#E6DFD3]/80 z-10 flex items-center justify-center">
                  <div className="animate-laser-sweep" style={{ background: "linear-gradient(90deg, transparent, #0E0D0C, transparent)" }} />
                  <span className="text-[9px] uppercase tracking-widest text-[#0E0D0C] font-semibold font-mono animate-pulse">
                    PREPARING {downloading}...
                  </span>
                </div>
              )}
              <QRCodeSVG
                value={publicProfileUrl}
                size={180}
                bgColor="#E6DFD3"
                fgColor="#0E0D0C"
                level="M"
              />
            </div>

            <div className="space-y-1.5 w-full">
              <p className="text-xs uppercase tracking-wider font-semibold text-white truncate">My Master QR Code</p>
              <p className="text-[10px] text-[#807B73] truncate font-mono">Target: {publicProfileUrl}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 w-full pt-2 border-t border-[#2A2825]">
              {["PNG", "SVG", "PDF"].map((f) => (
                <button
                  key={f}
                  onClick={() => handleDownload(f)}
                  disabled={downloading !== null}
                  className="text-[9px] uppercase tracking-widest py-2 rounded-sm border border-[#2A2825] text-[#555] hover:border-[#C2B49A] hover:text-white transition-all font-semibold disabled:opacity-40"
                >
                  {downloading === f ? "Exporting" : f}
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}