import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bugetul Nostru · Dani & Diana",
  description: "Monitorizare buget și finanțe familie",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ro">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
