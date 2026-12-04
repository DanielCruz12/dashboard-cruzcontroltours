"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import moment from "moment";
import "moment/locale/es";
import { Plus } from "lucide-react";
import { getColumns, STATUS_LABELS } from "./column";
import { RentalSummaryCards } from "./rental-summary-cards";
import { DataTable } from "@/components/ui/table/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DetailDrawer,
  type DetailSection,
} from "@/components/detail-drawer";
import { useDetailParam } from "@/hooks/use-detail-param";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchRentals } from "@/lib/store/rentalsSlice";
import { Rental, RentalStatus } from "@/services/rental-service";

const ALL = "all";

const STATUSES: RentalStatus[] = [
  "pending",
  "paid",
  "en_route",
  "completed",
  "cancelled",
];

function rentalSections(rental: Rental): DetailSection[] {
  return [
    {
      title: "Viaje",
      rows: [
        {
          label: "Fecha",
          value:
            moment(rental.date, "YYYY-MM-DD", true).isValid()
              ? moment(rental.date, "YYYY-MM-DD").locale("es").format("LL")
              : rental.date,
        },
        { label: "Hora", value: rental.time.slice(0, 5) },
        {
          label: "Estado",
          value: STATUS_LABELS[rental.status],
        },
        {
          label: "Retorno",
          value:
            rental.returnDate &&
            moment(rental.returnDate, "YYYY-MM-DD", true).isValid()
              ? moment(rental.returnDate, "YYYY-MM-DD").locale("es").format("LL")
              : (rental.returnDate ?? "—"),
        },
        { label: "Recogida", value: rental.pickupPlace },
        { label: "Destino", value: rental.destination },
      ],
    },
    {
      title: "Cliente y servicio",
      rows: [
        { label: "Cliente", value: rental.customerName },
        { label: "Vuelo", value: rental.flightInfo || "—" },
        { label: "Conductor", value: rental.driverName || "—" },
        { label: "Vehículo", value: rental.vehicleAlias || "—" },
        { label: "Notas", value: rental.notes || "—" },
      ],
    },
    {
      title: "Registro",
      rows: [
        {
          label: "Creado",
          value: moment(rental.createdAt).locale("es").format("LLL"),
        },
        {
          label: "Actualizado",
          value: moment(rental.updatedAt).locale("es").format("LLL"),
        },
        { label: "ID", value: rental.id },
      ],
    },
  ];
}

const RentalList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const items = useAppSelector((state) => state.rentals.items);
  const listStatus = useAppSelector((state) => state.rentals.listStatus);
  const listError = useAppSelector((state) => state.rentals.listError);

  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(ALL);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchRentals());
    }
  }, [dispatch, listStatus]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (dateFilter && item.date !== dateFilter) return false;
      if (statusFilter !== ALL && item.status !== statusFilter) return false;
      return true;
    });
  }, [items, dateFilter, statusFilter]);

  const hasFilters = dateFilter !== "" || statusFilter !== ALL;

  const openView = (rental: Rental) => {
    openDetail(rental.id);
  };

  const openEdit = (rental: Rental) => {
    router.push(`/panel/despachos/${rental.id}/editar`);
  };

  if (listStatus === "loading" || listStatus === "idle") {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Cargando despachos…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchRentals())} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <>
      <RentalSummaryCards items={items} />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="rental-filter-date">Fecha</Label>
            <Input
              id="rental-filter-date"
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              className="w-full sm:w-40"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rental-filter-status">Estado</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger id="rental-filter-status" className="w-full sm:w-40">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos</SelectItem>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {hasFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDateFilter("");
                setStatusFilter(ALL);
              }}
            >
              Limpiar
            </Button>
          )}
        </div>
        <Button asChild className="shrink-0">
          <Link href="/panel/despachos/nuevo">
            <Plus className="h-4 w-4" /> Crear despacho
          </Link>
        </Button>
      </div>
      <DataTable
        placeholder="Buscar por cliente..."
        columns={getColumns(openView, openEdit)}
        filterColumn="customerName"
        data={filtered}
        tableMinWidthClassName="min-w-[1100px]"
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title={
          selected
            ? `Despacho de ${selected.customerName}`
            : "Detalle del despacho"
        }
        subtitle="Información completa del despacho."
        sections={selected ? rentalSections(selected) : []}
        editHref={
          selected ? `/panel/despachos/${selected.id}/editar` : undefined
        }
      />
    </>
  );
};

export default RentalList;
