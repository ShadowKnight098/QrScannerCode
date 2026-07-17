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
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Automatically sign in user to set cookies and redirect to dashboard
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    const { error: oAuthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (oAuthError) {
      setError(oAuthError.message);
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

           <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 border border-[#2A2825] bg-[#151413] hover:bg-[#1C1B19] rounded-sm py-3.5 text-xs text-[#807B73] hover:text-white transition-all duration-300 uppercase tracking-widest font-semibold"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" className="mr-1">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" className="opacity-80"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" className="opacity-70"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" className="opacity-90"/>
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
}
