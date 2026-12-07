import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { DataTable } from "@/components/data-display/data-table";
import { Input } from "@/components/ui/input";
import { displayIdentifier, isPhoneLoginEmail } from "@/features/auth/identifier";
import { useDebounce } from "@/hooks/use-debounce";
import type { Tables } from "@/lib/database.types";
import { formatDateTime, formatPersonName } from "@/lib/format";
import { useProfiles } from "./api";

type Profile = Tables<"profiles">;
const PAGE_SIZE = 25;

export function UserList() {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const debounced = useDebounce(search, 350);
  const profiles = useProfiles({ search: debounced, page, pageSize: PAGE_SIZE });

  const columns = useMemo<ColumnDef<Profile, unknown>[]>(
    () => [
      {
        id: "name",
        header: t("auth.fullName"),
        cell: ({ row }) => (
          <span className="font-medium">
            {row.original.full_name ? formatPersonName(row.original.full_name) : "—"}
          </span>
        ),
      },
      {
        id: "email",
        header: t("auth.email"),
        cell: ({ row }) =>
          row.original.email && !isPhoneLoginEmail(row.original.email) ? (
            <a href={`mailto:${row.original.email}`} className="hover:underline">
              {row.original.email}
            </a>
          ) : (
            "—"
          ),
      },
      {
        id: "phone",
        header: t("auth.phone"),
        cell: ({ row }) => {
          const phone =
            row.original.phone ||
            (isPhoneLoginEmail(row.original.email) ? displayIdentifier(row.original.email) : "");
          return phone ? (
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="whitespace-nowrap hover:underline"
            >
              {phone}
            </a>
          ) : (
            "—"
          );
        },
      },
      {
        id: "created",
        header: t("admin.users.registered"),
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {formatDateTime(row.original.created_at, i18n.language)}
          </span>
        ),
      },
    ],
    [t, i18n.language],
  );

  return (
    <div className="space-y-5">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          placeholder={t("admin.users.search")}
          aria-label={t("admin.users.search")}
          className="pl-10"
        />
      </div>
      <DataTable
        columns={columns}
        data={profiles.data?.rows ?? []}
        getRowId={(p) => p.id}
        loading={profiles.isLoading}
        empty={profiles.isError ? t("admin.loadError") : t("admin.users.empty")}
        page={page}
        pageSize={PAGE_SIZE}
        total={profiles.data?.total ?? 0}
        onPageChange={setPage}
      />
    </div>
  );
}
