"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import DatePicker from "@/components/ui/date-picker";
import TimePicker from "@/components/ui/time-picker";
import { FormSelect, TextInput } from "@/components/form";
import {
  hasErrors,
  isDateString,
  isPositiveInt,
  isPrice,
  isTimeString,
  useFieldErrors,
} from "@/lib/validation";
import {
  createDeparture,
  DEPARTURE_STATUS_LABEL,
  Departure,
  DepartureStatus,
  updateDeparture,
} from "@/services/departure-service";
import { Tour } from "@/services/tour-service";
import { toErrorMessage } from "@/lib/api-client";

export type DepartureFormValues = {
  startDate: string;
  endDate: string;
  startTime: string;
  capacity: number;
  priceOverride: string | null;
  status: DepartureStatus;
};

type DepartureFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tour: Tour | null;
  departure: Departure | null;
  onSaved: () => void;
  /**
   * Modo borrador (form de crear/editar tour): en vez de llamar a la
   * API, entrega los valores validados y cierra. `tour` puede ser
   * null porque el tour aún no existe.
   */
  onSubmitValues?: (values: DepartureFormValues) => void;
};

type FieldErrors = {
  startDate?: string;
  startTime?: string;
  endDate?: string;
  capacity?: string;
  priceOverride?: string;
};

export function DepartureFormDialog({
  open,
  onOpenChange,
  tour,
  departure,
  onSaved,
  onSubmitValues,
}: DepartureFormDialogProps) {
  const [startDate, setStartDate] = useState(departure?.startDate ?? "");
  const [startTime, setStartTime] = useState(
    departure?.startTime ? departure.startTime.slice(0, 5) : "",
  );
  const [endDate, setEndDate] = useState(departure?.endDate ?? "");
  const [capacity, setCapacity] = useState(
    departure ? String(departure.capacity) : "",
  );
  const [priceOverride, setPriceOverride] = useState(
    departure?.priceOverride != null
      ? String(Number(departure.priceOverride))
      : "",
  );
  const [status, setStatus] = useState<DepartureStatus>(
    departure?.status ?? "open",
  );
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();
  const [saving, setSaving] = useState(false);

  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    clearError("startDate");
    if (endDate === "") setEndDate(value);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const startDateError = startDate
      ? isDateString("Elige la fecha de inicio.")(startDate)
      : "Elige la fecha de inicio.";
    if (startDateError) next.startDate = startDateError;
    const startTimeError = startTime
      ? isTimeString("Pon la hora exacta (p. ej. 09:00).")(startTime)
      : "Pon la hora exacta (p. ej. 09:00).";
    if (startTimeError) next.startTime = startTimeError;
    const endDateError = endDate
      ? isDateString("Elige la fecha de fin.")(endDate)
      : "Elige la fecha de fin.";
    if (endDateError) {
      next.endDate = endDateError;
    } else if (endDate < startDate) {
      next.endDate = "No puede ser antes del inicio.";
    }
    const capacityError = isPositiveInt("Debe ser 1 o más.")(capacity);
    if (capacityError) next.capacity = capacityError;
    const priceError = isPrice(
      "Precio inválido (número positivo).",
      true,
    )(priceOverride);
    if (priceError) next.priceOverride = priceError;
    setErrors(next);
    if (hasErrors(next)) return;

    const cap = Number(capacity);
    const values: DepartureFormValues = {
      startDate,
      endDate,
      startTime,
      capacity: cap,
      priceOverride: priceOverride.trim() === "" ? null : priceOverride.trim(),
      status,
    };

    if (onSubmitValues) {
      onSubmitValues(values);
      onOpenChange(false);
      return;
    }

    if (!tour) return;
    setSaving(true);
    try {
      if (departure) {
        await updateDeparture(departure.id, values);
        toast.success("Fecha actualizada con éxito");
      } else {
        await createDeparture({ tourId: tour.id, ...values });
        toast.success("Fecha agregada con éxito");
      }
      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.error(toErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {departure ? "Editar fecha" : "Agregar fecha"}
            {tour ? ` · ${tour.title}` : ""}
          </DialogTitle>
          <DialogDescription>
            Fecha y hora exacta en que sale este tour.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DatePicker
              id="departure-start-date"
              label="Fecha de inicio"
              required
              value={startDate}
              onChange={handleStartDateChange}
              error={errors.startDate}
            />
            <TimePicker
              id="departure-start-time"
              label="Hora exacta"
              required
              value={startTime}
              minuteStep={1}
              onChange={(value) => {
                setStartTime(value);
                clearError("startTime");
              }}
              error={errors.startTime}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DatePicker
              id="departure-end-date"
              label="Fecha de fin"
              required
              value={endDate}
              min={startDate || undefined}
              onChange={(value) => {
                setEndDate(value);
                clearError("endDate");
              }}
              error={errors.endDate}
            />
            <TextInput
              id="departure-capacity"
              label="Cupos"
              required
              type="number"
              min={1}
              step={1}
              value={capacity}
              placeholder="20"
              onChange={(event) => {
                setCapacity(event.target.value);
                clearError("capacity");
              }}
              error={errors.capacity}
            />
          </div>

          <TextInput
            id="departure-price"
            label="Precio especial (opcional)"
            value={priceOverride}
            onChange={(event) => {
              setPriceOverride(event.target.value);
              clearError("priceOverride");
            }}
            inputMode="decimal"
            placeholder={
              tour
                ? `Vacío = precio del tour ($${Number(tour.price).toFixed(2)})`
                : "Vacío = precio del tour"
            }
            error={errors.priceOverride}
          />

          <FormSelect
            id="departure-status"
            label="Estado"
            value={status}
            onValueChange={(value) => setStatus(value as DepartureStatus)}
            options={(
              Object.keys(DEPARTURE_STATUS_LABEL) as DepartureStatus[]
            ).map((value) => ({
              value,
              label: DEPARTURE_STATUS_LABEL[value],
            }))}
          />

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
