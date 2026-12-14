"use client";

import { X } from "lucide-react";
import { useAiStore } from "@/features/ai/stores/ai.store";
import { AiChatPanel } from "./AiChatPanel";
import { AiBotIcon, AiOrb } from "./AiIcon";

/** Floating bottom-right button. Toggles the chat popup that opens right above it. */
export function AiAssistantButton() {
  const isOpen = useAiStore((s) => s.isOpen);
  const setOpen = useAiStore((s) => s.setOpen);

  return (
    <>
      <AiChatPanel />
      <button
        type="button"
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
        title="Dotskills Assistant"
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
        className="focus-visible:ring-ring fixed right-4 bottom-4 z-40 cursor-pointer rounded-full shadow-[0_8px_28px_-6px_rgba(139,92,246,0.65)] transition duration-300 outline-none hover:scale-105 hover:shadow-[0_10px_36px_-6px_rgba(236,72,153,0.75)] focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-95"
      >
        <AiOrb animated className="size-16" faceClassName="inset-[4px]">
          {isOpen ? <X className="size-7" /> : <AiBotIcon className="size-12" />}
        </AiOrb>
      </button>
    </>
  );
}
