"use client";

import { useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
    }
  };

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthLabel = ["", "Minimal Security", "Good Security", "Premium Security"][strength];
  const strengthColor = ["", "#EF4444", "#C2B49A", "#E6DFD3"][strength];

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F7F6F5] flex relative">
      <div className="absolute inset-0 bg-editorial-grid opacity-[0.015] pointer-events-none" />
      <div className="absolute inset-0 bg-ambient-warmth pointer-events-none" />

      {/* Left Column (Brand Highlights) */}
      <div className="hidden lg:flex lg:w-[40%] bg-[#151413] border-r border-[#2A2825] flex-col items-center justify-between p-16 relative">
        <div className="w-full">
          <Link href="/" className="font-serif-editorial text-2xl italic tracking-tight text-white hover:text-[#E6DFD3] transition-colors">
            Qrly
          </Link>
        </div>

        <div className="space-y-10 text-left w-full max-w-[280px]">
          <div className="p-4 bg-[#E6DFD3] rounded-sm shadow-xl inline-block mx-auto mb-6">
            <QRCodeSVG value="https://qrly.app/register" size={100} bgColor="#E6DFD3" fgColor="#0E0D0C" level="M" />
          </div>
          <p className="font-serif-editorial text-2xl italic text-[#E6DFD3] mb-4">Studio Registration</p>
          <div className="space-y-4">
            {[
              "12 fully customized dynamic formats",
              "Multi-destination routing algorithms",
              "Real-time telemetry and logs details",
              "Print-ready SVG and layout PDF exports",
              "Free dynamic test environment layer",
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-[#C2B49A] text-xs mt-0.5">✓</span>
                <span className="text-xs text-[#807B73]">{f}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full text-left">
          <span className="text-[10px] uppercase tracking-widest text-[#807B73]">studio platform version 1.0</span>
        </div>
      </div>

      {/* Right Column (Form) */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-serif-editorial italic text-white">Create Account</h1>
            <p className="text-xs text-[#807B73]">
              Already registered?{" "}
              <Link href="/login" className="text-[#C2B49A] hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="text-xs text-[#C2B49A] bg-[#C2B49A]/5 border border-[#C2B49A]/20 rounded-sm px-4 py-3 font-mono">
                {error}
              </div>
            )}

            {success && (
              <div className="text-xs text-green-400 bg-green-500/5 border border-green-500/20 rounded-sm px-4 py-3 font-sans leading-relaxed">
                Registration successful! A verification email has been sent. Please confirm your email address to log in.
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Your name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
                className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-3.5 text-xs text-white placeholder:text-[#3D3934] focus:outline-none focus:border-[#C2B49A] transition-all font-sans"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="designer@studio.com"
                required
                className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-3.5 text-xs text-white placeholder:text-[#3D3934] focus:outline-none focus:border-[#C2B49A] transition-all font-sans"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">Secure password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 characters"
                required
                minLength={8}
                className="w-full bg-[#151413] border border-[#2A2825] rounded-sm px-4 py-3.5 text-xs text-white placeholder:text-[#3D3934] focus:outline-none focus:border-[#C2B49A] transition-all font-sans"
              />

              {password.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex gap-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-[2px] flex-1 rounded-full transition-all duration-500"
                        style={{ backgroundColor: i <= strength ? strengthColor : "#2A2825" }}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] uppercase tracking-widest" style={{ color: strengthColor }}>{strengthLabel}</p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E6DFD3] text-[#0E0D0C] text-xs font-semibold uppercase tracking-widest py-3.5 rounded-sm hover:bg-[#F7F6F5] transition-all duration-300 disabled:opacity-40 mt-4"
            >
              {loading ? "Registering..." : "Create Account"}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#2A2825]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#0E0D0C] px-3 text-[10px] uppercase tracking-widest text-[#807B73]">or signup using</span>
            </div>
          </div>

          <button className="w-full flex items-center justify-center gap-3 border border-[#2A2825] bg-[#151413] hover:bg-[#1C1B19] rounded-sm py-3.5 text-xs text-[#807B73] hover:text-white transition-all duration-300 uppercase tracking-widest font-semibold">
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
}
