// src/app/layout.js
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Guitar Tales",
  description: "AlphaTab demo",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* AlphaTab stylesheet */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/alphaTab.css"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* AlphaTab UMD bundle (minified) */}
        <Script
          src="https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/alphaTab.min.js"
          strategy="beforeInteractive"
        />
        {children}
      </body>
    </html>
  );
}
