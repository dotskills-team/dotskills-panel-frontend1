
"use client";

import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type RowSelectionState,
  type VisibilityState,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { IProject } from "@/types/project.types";
import { getProjectTrashTableColumns } from "./ProjectTrashColumn";
import { ProjectsTableError, ProjectsTableSkeleton } from "./ProjectTableSkeleton";
import { ProjectsTrashEmptyState } from "./ProjectTrashEmptyState";

interface ProjectsTrashTableProps {
  projects: IProject[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  hasActiveFilters: boolean;
  onRetry: () => void;
  selection: RowSelectionState;
  onSelectionChange: (selection: RowSelectionState) => void;
  onRestore: (project: IProject) => void;
  onPermanentDelete: (project: IProject) => void;
  canPermanentDelete?: boolean;
}

export function ProjectsTrashTable({
  projects,
  isLoading,
  isError,
  errorMessage,
  hasActiveFilters,
  onRetry,
  selection,
  onSelectionChange,
  onRestore,
  onPermanentDelete,
  canPermanentDelete = true,
}: ProjectsTrashTableProps) {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const columns = useMemo(
    () =>
      getProjectTrashTableColumns({
        onRestore,
        onPermanentDelete,
        canPermanentDelete,
      }),
    [onRestore, onPermanentDelete, canPermanentDelete],
  );

  const table = useReactTable({
    data: projects,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row._id,
    state: {
      rowSelection: selection,
      columnVisibility,
    },
    onRowSelectionChange: (updater) => {
      const next = typeof updater === "function" ? updater(selection) : updater;
      onSelectionChange(next);
    },
    onColumnVisibilityChange: setColumnVisibility,
    enableRowSelection: true,
  });

  return (
    <div className="rounded-lg border-2 border-border">
      {isLoading ? (
        <ProjectsTableSkeleton />
      ) : isError ? (
        <ProjectsTableError message={errorMessage} onRetry={onRetry} />
      ) : projects.length === 0 ? (
        <ProjectsTrashEmptyState hasActiveFilters={hasActiveFilters} />
      ) : (
        <div className="overflow-x-auto bg-card">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="bg-muted/50 hover:bg-muted/50"
                >
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} style={{ width: header.getSize() }}>
                      {header.isPlaceholder ? null : typeof header.column.columnDef.header ===
                        "string" ? (
                        <span className="text-xs font-medium uppercase">
                          {header.column.columnDef.header}
                        </span>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}