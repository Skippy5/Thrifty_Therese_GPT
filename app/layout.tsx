import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "thrifty-therese-gpt.vercel.app";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const imageUrl = `${protocol}://${host}/og.png`;

  return {
    title: "Thrifty Therese_GPT | Big style. Tiny receipt.",
    description:
      "A fast, cozy thrift-shop game about sharp eyes, small budgets, and giving great finds a second chance.",
    applicationName: "Thrifty Therese_GPT",
    openGraph: {
      title: "Thrifty Therese_GPT",
      description: "Big style. Tiny receipt. Can you curate the perfect thrift haul before the bell?",
      type: "website",
      images: [{ url: imageUrl, width: 1731, height: 909, alt: "Thrifty Therese_GPT — Big style. Tiny receipt." }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Thrifty Therese_GPT",
      description: "Big style. Tiny receipt. A three-minute Saturday salvage sprint.",
      images: [imageUrl],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
