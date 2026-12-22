import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bitify | Support Operations (AVEN)",
  description: "Bitify customer support email automation powered by AVEN",
  icons: { icon: "/bitify-icon.png" },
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
