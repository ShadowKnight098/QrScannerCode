"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

// ─── Navigation ──────────────────────────────────────────────────────────────

function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        scrolled
          ? "border-b border-[#2A2825] bg-[#0E0D0C]/90 backdrop-blur-md h-16"
          : "bg-transparent h-20"
      )}
    >
      <div className="max-w-5xl mx-auto px-6 h-full flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-serif-editorial text-2xl italic tracking-tight text-white group-hover:text-[#E6DFD3] transition-colors duration-300">
            Qrly
          </span>
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center gap-10">
          {["Features", "Journal"].map((item) => (
            <Link
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-xs tracking-widest uppercase text-[#807B73] hover:text-[#F7F6F5] transition-colors duration-300"
            >
              {item}
            </Link>
          ))}
        </div>

        {/* Action */}
        <div className="flex items-center gap-6">
          <Link
            href="/login"
            className="text-xs uppercase tracking-widest text-[#807B73] hover:text-[#F7F6F5] transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="text-xs uppercase tracking-widest bg-[#E6DFD3] text-[#0E0D0C] px-5 py-2.5 font-medium rounded-sm hover:bg-[#F7F6F5] transition-all duration-300"
          >
            Register
          </Link>
        </div>
      </div>
    </nav>
  );
}

// ─── Live Dynamic Demo ────────────────────────────────────────────────────────

const DEMO_ITEMS = [
  { label: "Website Link", url: "https://qrly.app", note: "Redirect to your web presence" },
  { label: "Digital Card", url: "BEGIN:VCARD\nFN:John Doe\nTEL:+919876543210\nEND:VCARD", note: "Save contact detail instantly" },
  { label: "UPI Request", url: "upi://pay?pa=store@upi&pn=Qrly&am=500", note: "Instant peer-to-peer payment" },
  { label: "Google Maps", url: "https://maps.google.com/?q=New+Delhi", note: "Direct link to physical location" },
];

function LiveQRDemo() {
  const [active, setActive] = useState(0);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(true);
      setTimeout(() => {
        setActive((prev) => (prev + 1) % DEMO_ITEMS.length);
        setFade(false);
      }, 400);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const current = DEMO_ITEMS[active];

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-[#151413] border border-[#2A2825] rounded-lg max-w-sm w-full mx-auto relative overflow-hidden group">
      <div className="absolute inset-0 bg-editorial-grid opacity-[0.03]" />
      
      {/* QR frame */}
      <div className="relative p-5 bg-[#E6DFD3] rounded-sm transition-all duration-500 hover:scale-[1.02] shadow-xl">
        <div className={cn("transition-all duration-500", fade ? "opacity-10 scale-95" : "opacity-100 scale-100")}>
          <QRCodeSVG
            value={current.url}
            size={160}
            bgColor="#E6DFD3"
            fgColor="#0E0D0C"
            level="M"
          />
        </div>
      </div>

      {/* Description */}
      <div className="mt-8 text-center min-h-[50px] space-y-1">
        <p className="font-serif-editorial text-xl italic text-[#E6DFD3]">{current.label}</p>
        <p className="text-xs text-[#807B73]">{current.note}</p>
      </div>

      {/* Tabs / Dots */}
      <div className="flex gap-2.5 mt-6">
        {DEMO_ITEMS.map((_, i) => (
          <button
            key={i}
            onClick={() => { setActive(i); }}
            className={cn(
              "w-1.5 h-1.5 rounded-full transition-all duration-300",
              active === i ? "bg-[#E6DFD3] scale-125" : "bg-[#2A2825] hover:bg-[#807B73]"
            )}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Stat counter ─────────────────────────────────────────────────────────────

function Stat({ value, label }) {
  return (
    <div className="space-y-1 text-left border-l border-[#2A2825] pl-6 py-2">
      <p className="text-4xl font-serif-editorial italic text-white tracking-tight">{value}</p>
      <p className="text-xs uppercase tracking-widest text-[#807B73]">{label}</p>
    </div>
  );
}

// ─── Featured Section Card ────────────────────────────────────────────────────

function FeatureCard({ num, title, desc }) {
  return (
    <div className="p-8 border border-[#2A2825] bg-[#151413] hover:border-[#3D3934] transition-all duration-300 rounded-sm space-y-6 flex flex-col justify-between min-h-[220px]">
      <p className="font-serif-editorial text-xl italic text-[#C2B49A]">{num}</p>
      <div className="space-y-2">
        <h3 className="font-sans text-sm font-semibold tracking-wide text-white">{title}</h3>
        <p className="font-sans text-xs text-[#807B73] leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

// ─── Main Landing Page ─────────────────────────────────────────────────────────

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F7F6F5] selection:bg-[#E6DFD3] selection:text-[#0E0D0C] relative">
      <Nav />
      
      {/* ambient backgrounds */}
      <div className="absolute inset-0 bg-ambient-warmth pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-[600px] bg-ambient-warmth-bottom pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-48 pb-28 md:pt-60 md:pb-44 max-w-5xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center">
        <div className="space-y-10">
          <div className="inline-flex items-center gap-2 border border-[#2A2825] px-3.5 py-1.5 rounded-full bg-[#151413]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2B49A]" />
            <span className="text-[10px] tracking-widest uppercase text-[#807B73]">dynamic routing engine</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-serif-editorial leading-[1.1] text-white">
            The art of <br />
            <span className="italic text-[#C2B49A]">flexible</span> links.
          </h1>

          <p className="text-sm md:text-base text-[#AAA59C] leading-relaxed max-w-md">
            Design dynamic QR interfaces tailored to your brand. Redirect users based on time, location, or devices. Change destination URLs anytime without reprinting.
          </p>

          <div className="flex gap-5 pt-2">
            <Link
              href="/register"
              className="bg-[#E6DFD3] text-[#0E0D0C] px-8 py-3.5 text-xs font-semibold uppercase tracking-widest rounded-sm hover:bg-[#F7F6F5] transition-all duration-300 hover:scale-[1.01]"
            >
              Get Started
            </Link>
            <Link
              href="#features"
              className="border border-[#2A2825] text-[#AAA59C] hover:text-white px-8 py-3.5 text-xs font-semibold uppercase tracking-widest rounded-sm hover:border-[#3D3934] transition-all duration-300"
            >
              Learn More
            </Link>
          </div>
        </div>

        <div>
          <LiveQRDemo />
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-[#2A2825] bg-[#151413]/40 py-20 md:py-24">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12">
          <Stat value="18M+" label="scans routed" />
          <Stat value="12" label="qr code formats" />
          <Stat value="2.4k+" label="studios & brands" />
          <Stat value="50ms" label="redirect latency" />
        </div>
      </section>

      {/* Features Bento */}
      <section id="features" className="py-32 max-w-5xl mx-auto px-6 space-y-20">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-widest text-[#C2B49A]">crafted features</p>
          <h2 className="text-3xl md:text-5xl font-serif-editorial leading-tight">Everything is dynamic.</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          <FeatureCard num="I" title="Multi-Link Engine" desc="Redirect scans dynamically to different pages based on system variables (Mobile/Desktop/Tablet or local scan times)." />
          <FeatureCard num="II" title="Bespoke Styles" desc="Style dynamic codes with fine-tuned parameters. Choose canvas background colors, gold accent foregrounds, and logos." />
          <FeatureCard num="III" title="Real-Time Logging" desc="Track scan timelines, geolocation ranges, and operating platforms instantly via our minimal editorial dashboard." />
          <FeatureCard num="IV" title="Static Formats" desc="Create offline permanent formats: vCard business details, local maps coordinates, SMS text messages, and direct UPI payment strings." />
          <FeatureCard num="V" title="Vector & PDF Exports" desc="Export code assets in print-ready Vector SVG formats, clean PNG files (1024px), or centered layouts on layout pages." />
          <FeatureCard num="VI" title="Hosted Pages" desc="Build dynamic hosted micropages (link in bio) with customizable sand themes. Add and sort page links via drags." />
        </div>
      </section>

      {/* Grid List of 12 Types */}
      <section className="py-16 max-w-5xl mx-auto px-6 border-t border-[#2A2825] space-y-10">
        <h3 className="font-serif-editorial text-2xl italic text-[#C2B49A] text-center">12 Dynamic Formats Covered</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {[
            { icon: "🌐", label: "Website Link" },
            { icon: "💬", label: "WhatsApp Chat" },
            { icon: "📞", label: "Phone Dial" },
            { icon: "📧", label: "Email Compose" },
            { icon: "💳", label: "UPI Payment" },
            { icon: "📍", label: "Google Maps" },
            { icon: "👤", label: "vCard Details" },
            { icon: "🔗", label: "Link-in-Bio" },
            { icon: "📄", label: "PDF Document" },
            { icon: "🖼️", label: "Image File" },
            { icon: "🎥", label: "Video File" },
            { icon: "💬", label: "SMS Text" },
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-3 p-6 border border-[#2A2825] bg-[#151413] hover:border-[#C2B49A]/30 transition-all duration-300 rounded-sm">
              <span className="text-2xl">{item.icon}</span>
              <span className="text-[10px] uppercase tracking-widest text-[#807B73]">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2A2825] py-12 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="font-serif-editorial text-xl italic text-white">Qrly</span>
            <span className="text-[10px] uppercase tracking-widest text-[#807B73]">© 2025 product studio</span>
          </div>
          <div className="flex gap-8">
            {["Privacy", "Terms", "Support", "Github"].map((item) => (
              <Link key={item} href="#" className="text-[10px] uppercase tracking-widest text-[#807B73] hover:text-white transition-colors duration-200">
                {item}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
