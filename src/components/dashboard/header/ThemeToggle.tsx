"use client";

import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ACCENTS,
  useTheme,
  type Accent,
  type Density,
  type Theme,
} from "@/providers/ThemeProvider";
import { cn } from "@/lib/utils";

const MODES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

// Swatch colors only for the picker chips (the real tokens live in globals.css)
const ACCENT_SWATCH: Record<Accent, string> = {
  indigo: "bg-[oklch(0.5_0.22_275)]",
  emerald: "bg-[oklch(0.55_0.15_160)]",
  rose: "bg-[oklch(0.57_0.22_10)]",
  sky: "bg-[oklch(0.55_0.15_235)]",
};

const DENSITIES: { value: Density; label: string }[] = [
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
];

export default function ThemeToggle() {
  const { theme, resolvedTheme, accent, density, setTheme, setAccent, setDensity } =
    useTheme();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-lg text-muted-foreground transition-all duration-200 hover:bg-accent hover:text-accent-foreground active:scale-95"
          title="Appearance"
          aria-label="Appearance settings"
        >
          {resolvedTheme === "dark" ? (
            <Moon className="size-5" />
          ) : (
            <Sun className="size-5" />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-72 space-y-4 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Palette className="size-4 text-primary" />
          Appearance
        </div>

        <section className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Mode</p>
          <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-muted p-1">
            {MODES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                aria-pressed={theme === value}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                  theme === value
                    ? "bg-card text-foreground shadow-card"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Accent color</p>
          <div className="flex gap-2.5">
            {ACCENTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAccent(value)}
                aria-label={`${value} accent`}
                aria-pressed={accent === value}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-popover transition-all hover:scale-110",
                  ACCENT_SWATCH[value],
                  accent === value && "ring-2 ring-ring",
                )}
              >
                {accent === value && <Check className="size-4" />}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Density</p>
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-muted p-1">
            {DENSITIES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setDensity(value)}
                aria-pressed={density === value}
                className={cn(
                  "rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                  density === value
                    ? "bg-card text-foreground shadow-card"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </PopoverContent>
    </Popover>
  );
}
