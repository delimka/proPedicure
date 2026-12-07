import { useMemo, useState } from "react";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DataTable } from "@/components/data-display/data-table";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDateKey, formatDateTime, formatPersonName } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAdminServices } from "@/features/services/api";
import { localizedServiceName } from "@/features/services/catalog";
import { useAdminBookings, useDeleteBookings, type Booking } from "./api";
import { isUpcoming, normalizeTime } from "./schedule";

const PAGE_SIZE = 20;

export function BookingAdmin() {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState("");
  const [upcomingOnly, setUpcomingOnly] = useState(
    () => localStorage.getItem("admin-upcoming") !== "false",
  );
  const [page, setPage] = useState(0);
  const [selection, setSelection] = useState<RowSelectionState>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const debounced = useDebounce(search, 350);

  const bookings = useAdminBookings({ search: debounced, upcomingOnly, page, pageSize: PAGE_SIZE });
  const services = useAdminServices();
  const remove = useDeleteBookings();
  const selectedIds = Object.keys(selection)
    .filter((k) => selection[k])
    .map(Number);

  const serviceName = useMemo(() => {
    const map = new Map(
      (services.data ?? []).map((s) => [s.id, localizedServiceName(s, i18n.language)]),
    );
    return (id: number) => map.get(id) ?? `#${id}`;
  }, [services.data, i18n.language]);

  const columns = useMemo<ColumnDef<Booking, unknown>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
            aria-label={t("admin.table.selectAll")}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
            aria-label={t("admin.table.selectRow")}
          />
        ),
      },
      {
        id: "when",
        header: t("admin.bookings.when"),
        cell: ({ row }) => {
          const b = row.original;
          return (
            <div className={cn("whitespace-nowrap", !isUpcoming(b) && "text-muted-foreground")}>
              <p className="font-semibold first-letter:uppercase">
                {formatDateKey(b.date, i18n.language)}
              </p>
              <p className="text-xs">{normalizeTime(b.time)}</p>
            </div>
          );
        },
      },
      {
        id: "client",
        header: t("admin.bookings.client"),
        cell: ({ row }) => (
          <div className="min-w-40">
            <p className="font-medium">{formatPersonName(row.original.name)}</p>
            {row.original.email ? (
              <a
                href={`mailto:${row.original.email}`}
                className="block text-xs text-muted-foreground hover:underline"
              >
                {row.original.email}
              </a>
            ) : null}
            {row.original.phone ? (
              <a
                href={`tel:${row.original.phone}`}
                className="block text-xs text-muted-foreground hover:underline"
              >
                {row.original.phone}
              </a>
            ) : null}
          </div>
        ),
      },
      {
        id: "services",
        header: t("admin.bookings.services"),
        cell: ({ row }) => (
          <p className="min-w-48 text-sm">{row.original.service_ids.map(serviceName).join(", ")}</p>
        ),
      },
      {
        id: "comment",
        header: t("booking.comment"),
        cell: ({ row }) => (
          <p className="max-w-64 text-sm text-muted-foreground">{row.original.comment || "—"}</p>
        ),
      },
      {
        id: "created",
        header: t("admin.bookings.created"),
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {formatDateTime(row.original.created_at, i18n.language)}
          </span>
        ),
      },
    ],
    [t, i18n.language, serviceName],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder={t("admin.bookings.search")}
            className="pl-10"
            aria-label={t("admin.bookings.search")}
          />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <Checkbox
            checked={upcomingOnly}
            onCheckedChange={(v) => {
              setUpcomingOnly(Boolean(v));
              localStorage.setItem("admin-upcoming", String(Boolean(v)));
              setPage(0);
            }}
          />
          {t("admin.bookings.upcomingOnly")}
        </label>
        <Button
          variant="destructive"
          disabled={!selectedIds.length}
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2 /> {t("common.delete")} {selectedIds.length ? `(${selectedIds.length})` : ""}
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={bookings.data?.rows ?? []}
        getRowId={(b) => String(b.id)}
        loading={bookings.isLoading}
        empty={bookings.isError ? t("admin.loadError") : t("admin.bookings.empty")}
        rowSelection={selection}
        onRowSelectionChange={setSelection}
        page={page}
        pageSize={PAGE_SIZE}
        total={bookings.data?.total ?? 0}
        onPageChange={(p) => {
          setPage(p);
          setSelection({});
        }}
      />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("admin.bookings.deleteTitle", { count: selectedIds.length })}
        description={t("admin.bookings.deleteText")}
        confirmLabel={t("common.delete")}
        pending={remove.isPending}
        onConfirm={() =>
          remove.mutate(selectedIds, {
            onSuccess: () => {
              toast.success(t("admin.bookings.deleted"));
              setSelection({});
              setConfirmOpen(false);
            },
            onError: (e) => toast.error(e.message),
          })
        }
      />
    </div>
  );
}
