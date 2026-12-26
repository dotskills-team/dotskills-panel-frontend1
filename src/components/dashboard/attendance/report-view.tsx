import type { JSONContent } from "@tiptap/react";
import type { ReactNode } from "react";

/** Renders a saved report as React elements, so no stored HTML is ever injected. */
function renderNode(node: JSONContent, key: number): ReactNode {
  const children = node.content?.map(renderNode);

  switch (node.type) {
    case "text": {
      let out: ReactNode = node.text;
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") out = <strong>{out}</strong>;
        if (mark.type === "italic") out = <em>{out}</em>;
      }
      return <span key={key}>{out}</span>;
    }
    case "hardBreak":
      return <br key={key} />;
    case "paragraph":
      return (
        <p key={key} className="min-h-5">
          {children}
        </p>
      );
    case "bulletList":
      return (
        <ul key={key} className="list-disc pl-6">
          {children}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} start={node.attrs?.start} className="list-decimal pl-6">
          {children}
        </ol>
      );
    case "listItem":
      return <li key={key}>{children}</li>;
    default:
      return null;
  }
}

export function ReportView({ content }: { content: JSONContent }) {
  return <div className="space-y-1 text-sm break-words">{content.content?.map(renderNode)}</div>;
}
