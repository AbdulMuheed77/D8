"use client";

import { useEffect } from "react";

export function ThemeInitializer() {
  useEffect(() => {
    const theme = window.localStorage.getItem("d8-theme");
    document.documentElement.dataset.d8Theme = theme === "dark" ? "dark" : "light";
  }, []);

  return null;
}
