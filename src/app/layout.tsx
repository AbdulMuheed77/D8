import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QalamGah Academy | Learn with purpose",
  description: "Explore practical learning paths and take your next step with QalamGah Academy.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
