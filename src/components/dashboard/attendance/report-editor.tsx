"use client";

import { EditorContent, useEditor, useEditorState, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered, Redo2, Undo2, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ReportEditorProps {
  initialContent?: JSONContent;
  onChange: (content: JSONContent, text: string) => void;
}

/** Rich text box for the daily task: bold, italic, numbered and bullet lists only. */
export function ReportEditor({ initialContent, onChange }: ReportEditorProps) {
  const editor = useEditor({
    extensions: [
      // Only what the server accepts; see attendance.report.ts in the backend.
      StarterKit.configure({
        blockquote: false,
        code: false,
        codeBlock: false,
        heading: false,
        horizontalRule: false,
        link: false,
        strike: false,
        underline: false,
      }),
    ],
    content: initialContent ?? "",
    immediatelyRender: false,
    autofocus: "end",
    editorProps: {
      attributes: {
        "aria-label": "Daily task",
        class: "min-h-48 px-3 py-2 text-sm outline-none [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getJSON(), editor.getText().trim()),
  });

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      ordered: editor?.isActive("orderedList") ?? false,
      bullet: editor?.isActive("bulletList") ?? false,
    }),
  });

  if (!editor) return <div className="h-60 rounded-lg border" />;

  const tool = (label: string, Icon: LucideIcon, run: () => void, pressed?: boolean) => (
    <Button
      type="button"
      variant={pressed ? "default" : "ghost"}
      size="icon-sm"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={run}
    >
      <Icon />
    </Button>
  );

  const chain = () => editor.chain().focus();

  return (
    <div className="overflow-hidden rounded-lg border focus-within:ring-2 focus-within:ring-ring/50">
      <div className="flex flex-wrap gap-1 border-b bg-muted/40 p-1">
        {tool("Bold", Bold, () => chain().toggleBold().run(), active?.bold)}
        {tool("Italic", Italic, () => chain().toggleItalic().run(), active?.italic)}
        {tool("Numbered list", ListOrdered, () => chain().toggleOrderedList().run(), active?.ordered)}
        {tool("Bullet list", List, () => chain().toggleBulletList().run(), active?.bullet)}
        {tool("Undo", Undo2, () => chain().undo().run())}
        {tool("Redo", Redo2, () => chain().redo().run())}
      </div>
      <EditorContent editor={editor} className="max-h-[45vh] overflow-y-auto" />
    </div>
  );
}
