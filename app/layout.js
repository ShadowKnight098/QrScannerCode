import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: {
    default: "Qrly — Dynamic QR Engine",
    template: "%s | Qrly",
  },
  description:
    "An elegant, high-end platform for dynamic QR codes, multi-destination routing, and bespoke digital interactions.",
  keywords: ["QR code", "dynamic QR", "editorial branding", "SaaS QR", "UPI payment QR"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className={`${sans.variable} ${serif.variable} ${mono.variable} antialiased bg-[#0E0D0C] text-[#F7F6F5]`}>
        {children}
      </body>
    </html>
  );
}
