import { NavigationIcon } from "./NavigationIcon";
import { Skeleton } from "./feedback";
import { Button } from "./Button";
import { SelectControl } from "./SelectControl";
const defaultSizes = [10, 20, 50, 100];
export type PaginationProps = {
  label?: string;
  sizes?: readonly number[];
  compactOptions?: boolean;
  page: number;
  pages: number;
  pending?: boolean;
  count: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};
export function Pagination({
  label = "Paginação",
  sizes = defaultSizes,
  compactOptions = false,
  page,
  pages,
  count,
  pending = false,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const lastPage = Math.max(1, pages);

  const limit = sizes.find((size) => size >= count) ?? sizes.at(-1) ?? pageSize;
  const displayed = Math.min(pageSize, limit);
  const first = count ? (page - 1) * pageSize + 1 : 0;
  const last = Math.min(page * pageSize, count);
  return (
    <nav className="wl-react-pagination ui-table-pagination" aria-label={label}>
      <span className="wl-react-pagination-count">
        {pending ? (
          <Skeleton inline="number" />
        ) : count ? (
          `${first}–${last} de ${count}`
        ) : (
          0
        )}{" "}
        {count === 1 ? "registro" : "registros"}
      </span>
      <div className="wl-react-pagination-controls">
        <SelectControl
          controlSize="small"
          aria-label="Itens por página"
          disabled={pending}
          value={String(pending ? pageSize : displayed)}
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
              data-selected-label={String(size)}
              disabled={size > limit}
              title={
                size > limit
                  ? `Com ${limit} por página, todos os registros já cabem em uma página.`
                  : undefined
              }
            >
              {compactOptions ? String(size) : `${size} por página`}
            </option>
          ))}
        </SelectControl>
      </div>
      <div className="wl-react-pagination-steps ui-table-pagination-actions">
        <Button
          size="small"
          layout="icon"
          variant="outline"
          aria-label="Página anterior"
          disabled={pending || page <= 1}
          disabledReason={
            pending
              ? "Carregando registros."
              : "Você já está na primeira página."
          }
          onClick={() => onPageChange(page - 1)}
        >
          <NavigationIcon direction="left" />
        </Button>
        <span className="ui-table-page" aria-live="polite">
          Página {page} de {pending ? <Skeleton inline="number" /> : lastPage}
        </span>
        <Button
          size="small"
          layout="icon"
          variant="outline"
          aria-label="Próxima página"
          disabled={pending || page >= lastPage}
          disabledReason={
            pending
              ? "Carregando registros."
              : "Não há mais registros para exibir."
          }
          onClick={() => onPageChange(page + 1)}
        >
          <NavigationIcon direction="right" />
        </Button>
      </div>
    </nav>
  );
}
