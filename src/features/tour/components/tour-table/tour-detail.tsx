"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import moment from "moment";
import "moment/locale/es";
import { CalendarPlus, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import type { DetailSection } from "@/components/detail-drawer";
import { formatPrice } from "./column";
import { DepartureFormDialog } from "./departure-form-dialog";
import { Category } from "@/services/category-service";
import {
  deleteDeparture,
  DEPARTURE_STATUS_LABEL,
  Departure,
  DepartureStatus,
  formatDepartureDate,
  formatDepartureDateTime,
  formatDepartureTime,
  sortDepartures,
} from "@/services/departure-service";
import { Tour } from "@/services/tour-service";
import { toErrorMessage } from "@/lib/api-client";

export const DEPARTURE_STATUS_STYLES: Record<DepartureStatus, string> = {
  open: "border-transparent bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
  closed: "border-transparent bg-amber-100 text-amber-900 hover:bg-amber-100",
  cancelled: "border-transparent bg-red-100 text-red-900 hover:bg-red-100",
};

export function tourSections(
  tour: Tour,
  category?: Category,
): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        ...(tour.description
          ? [{ label: "Descripción", value: tour.description }]
          : []),
        {
          label: "Precio",
          value: `${formatPrice(tour.price)} por persona`,
        },
        {
          label: "Duración",
          value: `${tour.durationDays} ${tour.durationDays === 1 ? "día" : "días"}`,
        },
        {
          label: "Categoría",
          value: category ? (
            category.name
          ) : (
            <span className="text-muted-foreground">Ninguna</span>
          ),
        },
        {
          label: "Estado",
          value: tour.active ? "Activo" : "Inactivo",
        },
      ],
    },
    {
      title: "Contenido",
      rows: [
        {
          label: "Imágenes",
          value:
            tour.images.length > 0
              ? `${tour.images.length} ${tour.images.length === 1 ? "imagen" : "imágenes"}`
              : "—",
        },
        {
          label: "Videos",
          value:
            tour.videos.length > 0
              ? `${tour.videos.length} ${tour.videos.length === 1 ? "video" : "videos"}`
              : "—",
        },
        {
          label: "Criterios de reseña",
          value:
            tour.reviewCriteria.length > 0
              ? tour.reviewCriteria.join(", ")
              : "—",
        },
      ],
    },
    {
      title: "Registro",
      rows: [
        {
          label: "Creado",
          value: moment(tour.createdAt).locale("es").format("LLL"),
        },
        { label: "ID", value: tour.id },
      ],
    },
  ];
}

type TourDeparturesProps = {
  tour: Tour;
  departures: Departure[];
  canWrite: boolean;
  onChanged: () => void;
};

/** Fechas disponibles del tour (crear/editar/borrar dentro del drawer). */
export function TourDepartures({
  tour,
  departures,
  canWrite,
  onChanged,
}: TourDeparturesProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Departure | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const tourDepartures = sortDepartures(
    departures.filter((item) => item.tourId === tour.id),
  );

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (departure: Departure) => {
    setEditing(departure);
    setFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await deleteDeparture(deleteId);
      toast.success("Fecha eliminada con éxito");
      setDeleteId(null);
      onChanged();
    } catch (error) {
      toast.error(toErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section
      aria-label="Fechas disponibles"
      className="rounded-2xl border border-border p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Fechas disponibles ({tourDepartures.length})
        </h3>
        {canWrite && (
          <Button size="sm" onClick={openCreate}>
            <CalendarPlus className="h-4 w-4" /> Agregar fecha
          </Button>
        )}
      </div>

      {tourDepartures.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          Este tour aún no tiene fechas disponibles.
        </p>
      ) : (
        <ul className="space-y-2">
          {tourDepartures.map((departure) => {
            const time = formatDepartureTime(departure.startTime);
            const multiDay = departure.endDate !== departure.startDate;
            return (
              <li
                key={departure.id}
                className="flex items-center gap-3 rounded-xl border border-border px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {formatDepartureDateTime(departure)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {multiDay
                      ? `Hasta ${formatDepartureDate(departure.endDate)} · `
                      : ""}
                    {departure.capacity}{" "}
                    {departure.capacity === 1 ? "cupo" : "cupos"} ·{" "}
                    {departure.priceOverride != null
                      ? `${formatPrice(departure.priceOverride)} (especial)`
                      : `${formatPrice(tour.price)}`}
                    {time ? "" : " · hora por definir"}
                  </p>
                </div>
                <Badge className={DEPARTURE_STATUS_STYLES[departure.status]}>
                  {DEPARTURE_STATUS_LABEL[departure.status]}
                </Badge>
                {canWrite && (
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label="Editar fecha"
                      onClick={() => openEdit(departure)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label="Eliminar fecha"
                      onClick={() => setDeleteId(departure.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <DepartureFormDialog
        key={`${editing?.id ?? "new"}-${formOpen}`}
        open={formOpen}
        onOpenChange={setFormOpen}
        tour={tour}
        departure={editing}
        onSaved={onChanged}
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(openValue) => {
          if (!openValue) setDeleteId(null);
        }}
        title="Eliminar fecha"
        description="¿Estás seguro de que deseas eliminar esta fecha? Las reservas que la usen quedarán sin salida asignada."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
