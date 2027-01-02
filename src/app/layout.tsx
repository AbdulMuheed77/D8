import type { Metadata } from "next";
import { MotionProvider } from "@/components/motion/primitives";
import { ThemeInitializer } from "@/components/public/theme-initializer";
import "./globals.css";

export const metadata: Metadata = {
  title: "D8 Institute | Education That Moves You Forward",
  description: "Discover meaningful learning experiences, build practical skills, and take the next step towards your future with D8 Institute.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <MotionProvider>
          <ThemeInitializer />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
