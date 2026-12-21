import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Harbor & Pine — AI Support Operations",
  description: "AI customer support dashboard backed by Gmail, Gemini, and Supabase",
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
