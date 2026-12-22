import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bitify | Support Operations (AVEN)",
  description: "Bitify customer support email automation powered by AVEN",
  icons: {
    icon: "/aven-favicon.svg",
    shortcut: "/aven-favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
