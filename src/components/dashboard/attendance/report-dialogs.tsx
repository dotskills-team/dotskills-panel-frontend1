"use client";

import { useState } from "react";
import type { JSONContent } from "@tiptap/react";
import { toast } from "sonner";
import { FileText, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSubmitReport } from "@/features/attendance/hooks/use-attendance";
import { formatDay, userName } from "@/features/attendance/utils/attendance.utils";
import type { IAttendance } from "@/types/attendance.types";

import { ReportEditor } from "./report-editor";
import { ReportView } from "./report-view";

/** The form is mounted only while the dialog is open, so it always starts from the saved report. */
function ReportForm({ record, onDone }: { record: IAttendance; onDone: () => void }) {
  const submit = useSubmitReport();
  const saved = record.workReport;
  const [content, setContent] = useState<JSONContent | undefined>(saved?.content);
  const [text, setText] = useState(saved?.text ?? "");

  const save = async () => {
    if (!content) return;
    try {
      await submit.mutateAsync(content);
      toast.success("Daily task submitted");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to submit the daily task");
    }
  };

  return (
    <>
      <ReportEditor
        initialContent={saved?.content}
        onChange={(next, plain) => {
          setContent(next);
          setText(plain);
        }}
      />
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button disabled={!text || submit.isPending} onClick={save}>
          {submit.isPending && <Loader2 className="animate-spin" />}
          {saved ? "Update" : "Submit"}
        </Button>
      </div>
    </>
  );
}

export function SubmitReportDialog({
  open,
  onOpenChange,
  record,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: IAttendance;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* An accidental outside click must not throw away what was typed. */}
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Daily task</DialogTitle>
          <DialogDescription>
            Write everything you worked on today. You can edit it until you check out.
          </DialogDescription>
        </DialogHeader>
        <ReportForm record={record} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

/** Table-cell button that opens a saved report. */
export function ViewReportButton({ record }: { record: IAttendance }) {
  const [open, setOpen] = useState(false);
  const report = record.workReport;
  if (!report) return <span className="text-xs text-muted-foreground">No report</span>;

  const name = typeof record.user === "string" ? "" : `${userName(record.user)} · `;

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <FileText /> View
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Daily task</DialogTitle>
            <DialogDescription>
              {name}
              {formatDay(record.date)}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto">
            <ReportView content={report.content} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
