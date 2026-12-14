"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import projectApi from "@/features/project/api/project.api";
import { projectKeys } from "@/features/project/api/project.keys";
import { STATUS_LABELS } from "@/features/project/constants/project-table.constants";
import { getErrorMessage } from "@/utils/getErrorMessage";

interface UpdateStatusSubmenuProps {
  projectId: string;
  status: string;
  /** For pages that don't load projects through TanStack Query */
  onUpdated?: () => void;
}

/** "Update status" entry of a project row's action menu. */
export function UpdateStatusSubmenu({ projectId, status, onUpdated }: UpdateStatusSubmenuProps) {
  const queryClient = useQueryClient();

  // Callbacks live here, not in mutate(): the menu unmounts before the request ends
  const updateStatus = useMutation({
    mutationFn: (next: string) => projectApi.updateStatus(projectId, next),
    onSuccess: () => {
      toast.success("Project status updated.");
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      onUpdated?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "Failed to update status.")),
  });

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="gap-2">
        <RefreshCw className="h-4 w-4" />
        Update status
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuRadioGroup
          value={status}
          onValueChange={(next) => {
            if (next !== status) updateStatus.mutate(next);
          }}
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <DropdownMenuRadioItem key={value} value={value}>
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
