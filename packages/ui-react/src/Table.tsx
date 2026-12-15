import { useState, type ReactNode } from "react";
import { ActionMenu, type ActionMenuItem } from "./ActionMenu";
import { TableCell } from "./TableCell";
import { Pagination } from "./Pagination";

export type TableRow = {
  id: string;
  cells: ReactNode[];
  actions?: ActionMenuItem[];
  actionLabel?: string;
};
export function Table({
  caption,
  columns,
  rows,
  initialPageSize = 3,
  pageSizes = [3, 5, 10],
}: {
  caption: string;
  columns: string[];
  rows: TableRow[];
  initialPageSize?: number;
  pageSizes?: number[];
}) {
  const hasActions = rows.some((row) => row.actions?.length);
  const [size, setSize] = useState(initialPageSize);
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const safePage = Math.min(page, pages - 1);
  const available = [...new Set([size, ...pageSizes])]
    .filter((n) => Number.isInteger(n) && n > 0)
    .sort((a, b) => a - b);
  return (
    <div className="ui-table-frame">
      <div
        className="ui-table-scroll"
        role="region"
        aria-label={caption}
        tabIndex={0}
      >
        <table className="ui-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={`${column}-${index}`} scope="col">
                  {column}
                </th>
              ))}
              {hasActions && (
                <th className="wl-table-actions" scope="col">
                  Ações
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.slice(safePage * size, (safePage + 1) * size).map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, index) =>
                  index === 0 ? (
                    <th key={index} scope="row">
                      <TableCell>{cell}</TableCell>
                    </th>
                  ) : (
                    <td key={index}>
                      <TableCell>{cell}</TableCell>
                    </td>
                  ),
                )}
                {hasActions && (
                  <td className="wl-table-actions">
                    {!!row.actions?.length && (
                      <ActionMenu
                        label={row.actionLabel ?? "Ações de " + row.id}
                        items={row.actions}
                        triggerLayout="icon"
                      />
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        compactOptions
        label={`Paginação: ${caption}`}
        count={rows.length}
        page={safePage + 1}
        pages={pages}
        pageSize={size}
        sizes={available}
        onPageChange={(next) => setPage(next - 1)}
        onPageSizeChange={(next) => {
          setSize(next);
          setPage(0);
        }}
      />
    </div>
  );
}
