import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "D8 Institute | Learn with purpose",
  description: "Explore practical learning paths and take your next step with D8 Institute.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
