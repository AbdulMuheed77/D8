import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QalamGah Academy · Design system",
  description: "The shared design foundation for QalamGah Academy.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
