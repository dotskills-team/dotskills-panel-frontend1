import { cn } from "@/lib/utils";
import type { AiChatMessage } from "@/features/ai/stores/ai.store";
import { AiMarkdown } from "./AiMarkdown";
import { AiBotIcon, AiOrb } from "./AiIcon";

export function AiMessageBubble({ message }: { message: AiChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex gap-2", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <AiOrb className="mt-0.5 size-8">
          <AiBotIcon className="size-5.5" />
        </AiOrb>
      )}
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-br-sm whitespace-pre-wrap break-words"
            : "bg-muted text-foreground rounded-bl-sm",
          message.isError && "bg-destructive/10 text-destructive",
        )}
      >
        {isUser || message.isError ? message.content : <AiMarkdown text={message.content} />}
      </div>
    </div>
  );
}
