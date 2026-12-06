import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { readPreferences, resolveAppearance } from "@/lib/preferences";
import { useMounted } from "@/lib/utils";

export function Appearance() {
  const mounted = useMounted();
  const appearance = useStore(s => readPreferences(s.profile.onboardingDetails?.preferences).appearance);
  useEffect(() => {
    if (!mounted) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = resolveAppearance(appearance, media.matches);
      document.documentElement.classList.toggle("dark", resolved === "dark");
      document.documentElement.style.colorScheme = resolved;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [appearance, mounted]);
  return null;
}