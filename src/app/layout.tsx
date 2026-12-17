import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./experience.css";
import "./orders.css";
import "./premium.css";
import "./app-experience.css";
import "./delivery-home.css";
import "./cravings.css";
import "./restaurant-theme.css";
import "./logo-theme.css";
import "./official-pages.css";
import "./type-and-logo.css";
import "./showcase-reference.css";
import "./order-experience.css";
import "./admin-workspace.css";
import "./dubai.css";

export const metadata: Metadata = {
  title: "foodex — Real taste. Real goodness.",
  applicationName: "foodex",
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
  description: "Shop delicious ready-to-eat meals, snacks, breakfast favourites, spices and pantry staples at foodex. Real taste delivered across Dubai.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{!process.env.DATABASE_URL && <div role="status" className="bg-amber-100 px-4 py-2 text-center text-xs font-semibold text-amber-950">Preview mode: connect a hosted PostgreSQL database to enable accounts, orders and catering.</div>}{children}</body>
    </html>
  );
}
