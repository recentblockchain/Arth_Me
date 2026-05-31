import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Arth_Social — an adaptive social layer for the internet",
  description:
    "A next-generation Web3 social platform: unified DID identity, dynamic reputation, AI-native feeds, continuous monetization and invisible governance. Built by the Blockchain Data Intelligence Lab.",
  icons: { icon: "/logo.svg" },
  openGraph: {
    title: "Arth_Social",
    description: "An adaptive social layer for the internet.",
    images: ["/logo.svg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
