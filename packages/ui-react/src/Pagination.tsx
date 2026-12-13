import { Button } from "./Button";
import { SelectControl } from "./SelectControl";
export type PaginationProps = {
  page: number;
  pages: number;
  count: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};
export function Pagination({
  page,
  pages,
  count,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const lastPage = Math.max(1, pages);
  const sizes = [10, 20, 50, 100];
  const limit = sizes.find((size) => size >= count) ?? sizes[sizes.length - 1]!;
  const displayed = Math.min(pageSize, limit);
  return (
    <nav className="wl-react-pagination" aria-label="Paginação">
      <span className="wl-react-pagination-count">
        {count} {count === 1 ? "registro" : "registros"}
      </span>
      <div className="wl-react-pagination-controls">
        <SelectControl
          aria-label="Itens por página"
          value={String(displayed)}
          onChange={(event) => {
            const size = Number(event.target.value);
            if (sizes.includes(size) && size <= limit && size !== displayed)
              onPageSizeChange(size);
          }}
        >
          {sizes.map((size) => (
            <option
              key={size}
              value={size}
              disabled={size > limit}
              title={
                size > limit
                  ? `Com ${limit} por página, todos os registros já cabem em uma página.`
                  : undefined
              }
            >
              {`${size} por página`}
            </option>
          ))}
        </SelectControl>
        <div className="wl-react-pagination-steps">
          <Button
            variant="outline"
            aria-label="Página anterior"
            disabled={page <= 1}
            disabledReason="Você já está na primeira página."
            onClick={() => onPageChange(page - 1)}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m14 6-6 6 6 6" />
            </svg>
          </Button>
          <span aria-live="polite">
            {page} de {lastPage}
          </span>
          <Button
            variant="outline"
            aria-label="Próxima página"
            disabled={page >= lastPage}
            disabledReason="Não há mais registros para exibir."
            onClick={() => onPageChange(page + 1)}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m10 6 6 6-6 6" />
            </svg>
          </Button>
        </div>
      </div>
    </nav>
  );
}
