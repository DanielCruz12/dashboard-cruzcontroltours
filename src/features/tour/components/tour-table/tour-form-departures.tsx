"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarPlus, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "./column";
import { DEPARTURE_STATUS_STYLES } from "./tour-detail";
import {
  DepartureFormDialog,
  type DepartureFormValues,
} from "./departure-form-dialog";
import {
  createDeparture,
  deleteDeparture,
  DEPARTURE_STATUS_LABEL,
  type Departure,
  formatDepartureDate,
  formatDepartureDateTime,
  formatDepartureTime,
  listDepartures,
  sortDepartures,
  updateDeparture,
} from "@/services/departure-service";
import type { Tour } from "@/services/tour-service";
import { toErrorMessage } from "@/lib/api-client";

export type DepartureDraft = DepartureFormValues & { tempId: string };

export type TourDeparturesState = {
  departures: Departure[];
  originals: Departure[];
  drafts: DepartureDraft[];
  deletedIds: string[];
};

export const EMPTY_DEPARTURES_STATE: TourDeparturesState = {
  departures: [],
  originals: [],
  drafts: [],
  deletedIds: [],
};

function isSame(a: Departure, b: Departure): boolean {
  return (
    a.startDate === b.startDate &&
    a.endDate === b.endDate &&
    (a.startTime ?? null) === (b.startTime ?? null) &&
    a.capacity === b.capacity &&
    (a.priceOverride ?? null) === (b.priceOverride ?? null) &&
    a.status === b.status
  );
}

/**
 * Aplica los cambios de fechas de un tour ya guardado: borra las
 * quitadas, actualiza las modificadas y crea los borradores.
 */
export async function saveTourDepartures(
  tourId: string,
  state: TourDeparturesState,
): Promise<void> {
  for (const id of state.deletedIds) {
    await deleteDeparture(id);
  }
  for (const current of state.departures) {
    const original = state.originals.find((item) => item.id === current.id);
    if (!original || !isSame(original, current)) {
      await updateDeparture(current.id, {
        startDate: current.startDate,
        endDate: current.endDate,
        startTime: current.startTime,
        capacity: current.capacity,
        priceOverride: current.priceOverride,
        status: current.status,
      });
    }
  }
  for (const draft of state.drafts) {
    await createDeparture({
      tourId,
      startDate: draft.startDate,
      endDate: draft.endDate,
      startTime: draft.startTime,
      capacity: draft.capacity,
      priceOverride: draft.priceOverride,
      status: draft.status,
    });
  }
}

type TourFormDeparturesProps = {
  tour: Tour | null;
  /** Precio actual del formulario (para mostrar cuando no hay especial). */
  tourPrice: string;
  onChange: (state: TourDeparturesState) => void;
};

/**
 * Fechas disponibles dentro del form de crear/editar tour. Todo es
 * local hasta que se guarda el tour: al crear son borradores, al
 * editar se sincronizan las diferencias.
 */
export function TourFormDepartures({
  tour,
  tourPrice,
  onChange,
}: TourFormDeparturesProps) {
  const [originals, setOriginals] = useState<Departure[]>([]);
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [drafts, setDrafts] = useState<DepartureDraft[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(tour !== null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const tempCounter = useRef(0);

  useEffect(() => {
    if (!tour) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    listDepartures(tour.id)
      .then((data) => {
        if (cancelled) return;
        setOriginals(data);
        setDepartures(data);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(toErrorMessage(error));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tour]);

  useEffect(() => {
    onChange({ departures, originals, drafts, deletedIds });
  }, [departures, originals, drafts, deletedIds, onChange]);

  const openCreate = () => {
    setEditingId(null);
    setEditingDraftId(null);
    setFormOpen(true);
  };

  const openEditDeparture = (departure: Departure) => {
    setEditingId(departure.id);
    setEditingDraftId(null);
    setFormOpen(true);
  };

  const openEditDraft = (draft: DepartureDraft) => {
    setEditingId(null);
    setEditingDraftId(draft.tempId);
    setFormOpen(true);
  };

  const handleValues = useCallback(
    (values: DepartureFormValues) => {
      if (editingId) {
        setDepartures((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, ...values } : item,
          ),
        );
      } else if (editingDraftId) {
        setDrafts((prev) =>
          prev.map((item) =>
            item.tempId === editingDraftId ? { ...values, tempId: item.tempId } : item,
          ),
        );
      } else {
        tempCounter.current += 1;
        const tempId = `draft-${Date.now()}-${tempCounter.current}`;
        setDrafts((prev) => [...prev, { ...values, tempId }]);
      }
      setEditingId(null);
      setEditingDraftId(null);
    },
    [editingId, editingDraftId],
  );

  const removeDeparture = (id: string) => {
    setDepartures((prev) => prev.filter((item) => item.id !== id));
    setDeletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const removeDraft = (tempId: string) => {
    setDrafts((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const editingDeparture =
    departures.find((item) => item.id === editingId) ?? null;
  const editingDraft = drafts.find((item) => item.tempId === editingDraftId);
  const dialogDeparture: Departure | null = editingDeparture
    ? editingDeparture
    : editingDraft
      ? {
          id: editingDraft.tempId,
          tourId: tour?.id ?? "",
          startDate: editingDraft.startDate,
          endDate: editingDraft.endDate,
          startTime: editingDraft.startTime,
          capacity: editingDraft.capacity,
          priceOverride: editingDraft.priceOverride,
          status: editingDraft.status,
        }
      : null;

  const sorted = sortDepartures(departures);
  const sortedDrafts = [...drafts].sort((a, b) => {
    if (a.startDate !== b.startDate)
      return a.startDate < b.startDate ? -1 : 1;
    return (a.startTime ?? "") < (b.startTime ?? "") ? -1 : 1;
  });
  const total = sorted.length + sortedDrafts.length;

  const basePrice =
    tourPrice.trim() !== "" && Number(tourPrice) > 0 ? tourPrice : null;

  const priceLabel = (priceOverride: string | null): string => {
    if (priceOverride != null) return `${formatPrice(priceOverride)} (especial)`;
    return basePrice ? formatPrice(basePrice) : "Precio por definir";
  };

  return (
    <section
      aria-label="Fechas disponibles"
      className="rounded-2xl border border-neutral-200 p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Fechas disponibles ({total})
        </h3>
        <Button type="button" size="sm" onClick={openCreate}>
          <CalendarPlus className="h-4 w-4" /> Agregar fecha
        </Button>
      </div>

      {loading ? (
        <p className="rounded-xl border border-dashed border-neutral-200 px-4 py-6 text-center text-sm text-neutral-500">
          Cargando fechas…
        </p>
      ) : loadError ? (
        <p className="rounded-xl border border-dashed border-neutral-200 px-4 py-6 text-center text-sm font-medium text-red-600">
          {loadError}
        </p>
      ) : total === 0 ? (
        <p className="rounded-xl border border-dashed border-neutral-200 px-4 py-6 text-center text-sm text-neutral-500">
          Este tour aún no tiene fechas disponibles.
        </p>
      ) : (
        <ul className="space-y-2">
          {sorted.map((departure) => {
            const time = formatDepartureTime(departure.startTime);
            const multiDay = departure.endDate !== departure.startDate;
            return (
              <li
                key={departure.id}
                className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900">
                    {formatDepartureDateTime(departure)}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {multiDay
                      ? `Hasta ${formatDepartureDate(departure.endDate)} · `
                      : ""}
                    {departure.capacity}{" "}
                    {departure.capacity === 1 ? "cupo" : "cupos"} ·{" "}
                    {priceLabel(departure.priceOverride)}
                    {time ? "" : " · hora por definir"}
                  </p>
                </div>
                <Badge className={DEPARTURE_STATUS_STYLES[departure.status]}>
                  {DEPARTURE_STATUS_LABEL[departure.status]}
                </Badge>
                <div className="flex shrink-0 gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Editar fecha"
                    onClick={() => openEditDeparture(departure)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Quitar fecha"
                    onClick={() => removeDeparture(departure.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            );
          })}
          {sortedDrafts.map((draft) => {
            const time = formatDepartureTime(draft.startTime);
            const multiDay = draft.endDate !== draft.startDate;
            return (
              <li
                key={draft.tempId}
                className="flex items-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900">
                    {formatDepartureDate(draft.startDate)}
                    {time ? ` · ${time}` : " · sin hora"}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {multiDay
                      ? `Hasta ${formatDepartureDate(draft.endDate)} · `
                      : ""}
                    {draft.capacity}{" "}
                    {draft.capacity === 1 ? "cupo" : "cupos"} ·{" "}
                    {priceLabel(draft.priceOverride)}
                  </p>
                </div>
                <Badge className={DEPARTURE_STATUS_STYLES[draft.status]}>
                  {DEPARTURE_STATUS_LABEL[draft.status]}
                </Badge>
                <div className="flex shrink-0 gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Editar fecha"
                    onClick={() => openEditDraft(draft)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Quitar fecha"
                    onClick={() => removeDraft(draft.tempId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <DepartureFormDialog
        key={`${editingId ?? editingDraftId ?? "new"}-${formOpen}`}
        open={formOpen}
        onOpenChange={setFormOpen}
        tour={tour}
        departure={dialogDeparture}
        onSaved={() => {}}
        onSubmitValues={handleValues}
      />
    </section>
  );
}
