"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  FormError,
  FormSelect,
  TextInput,
} from "@/components/form";
import {
  hasErrors,
  isPositiveInt,
  isPrice,
  required,
  requiredSelect,
  useFieldErrors,
} from "@/lib/validation";
import { shortId } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createBooking, updateBooking } from "@/lib/store/bookingsSlice";
import { Booking, BookingStatus } from "@/services/booking-service";
import {
  Departure,
  formatDepartureDateTime,
  sortDepartures,
} from "@/services/departure-service";
import { Tour } from "@/services/tour-service";
import { toErrorMessage } from "@/lib/api-client";
import { formatPrice } from "../../lib/payment";

type BookingFormProps = {
  booking: Booking | null;
  tours: Tour[];
  departures?: Departure[];
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  tourId?: string;
  userId?: string;
  guests?: string;
  totalPrice?: string;
};

export function BookingForm({
  booking,
  tours,
  departures = [],
  onSuccess,
  onCancel,
}: BookingFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.bookings.saveStatus);
  const saveError = useAppSelector((state) => state.bookings.saveError);

  const [tourId, setTourId] = useState(booking ? booking.tourId : "");
  const [userId, setUserId] = useState(booking ? booking.userId : "");
  const [guests, setGuests] = useState(booking ? String(booking.guests) : "1");
  const [totalPrice, setTotalPrice] = useState(
    booking ? String(Number(booking.totalPrice)) : "",
  );
  const [departureId, setDepartureId] = useState(
    booking?.departureId ?? "none",
  );
  const [status, setStatus] = useState<BookingStatus>(
    booking ? booking.status : "pending",
  );
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();

  const saving = saveStatus === "loading";

  const selectedTour = useMemo(
    () => tours.find((tour) => tour.id === tourId),
    [tours, tourId],
  );
  const tourDepartures = useMemo(
    () =>
      tourId
        ? sortDepartures(departures.filter((item) => item.tourId === tourId))
        : [],
    [departures, tourId],
  );
  const selectedDeparture = useMemo(
    () =>
      departureId !== "none"
        ? tourDepartures.find((item) => item.id === departureId)
        : undefined,
    [tourDepartures, departureId],
  );

  const expected = useMemo(() => {
    if (!selectedTour) return null;
    const g = Number(guests);
    if (!Number.isInteger(g) || g < 1) return null;
    const override = selectedDeparture?.priceOverride;
    const unit =
      override !== null &&
      override !== undefined &&
      String(override).trim() !== "" &&
      Number(override) > 0
        ? Number(override)
        : Number(selectedTour.price);
    if (!Number.isFinite(unit)) return null;
    return Math.round(unit * g * 100) / 100;
  }, [selectedTour, selectedDeparture, guests]);

  const entered =
    totalPrice.trim() !== "" && Number.isFinite(Number(totalPrice))
      ? Number(totalPrice)
      : null;

  const handleTourChange = (value: string) => {
    setTourId(value);
    setDepartureId("none");
    clearError("tourId");
    if (!booking && totalPrice.trim() === "") {
      const tour = tours.find((item) => item.id === value);
      const g = Number(guests);
      if (tour && Number.isInteger(g) && g >= 1) {
        const unit = Number(tour.price);
        if (Number.isFinite(unit)) {
          setTotalPrice(String(Math.round(unit * g * 100) / 100));
        }
      }
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    if (!booking) {
      const tourError = requiredSelect("Debes seleccionar un tour.")(tourId);
      if (tourError) next.tourId = tourError;
      const userError = required("El usuario es requerido.")(userId);
      if (userError) next.userId = userError;
    }
    const guestsError = isPositiveInt("Debe ser 1 o más.")(guests);
    if (guestsError) next.guests = guestsError;
    const priceError = totalPrice.trim()
      ? isPrice("Precio inválido (número positivo, máx. 2 decimales).")(
          totalPrice,
        )
      : "El total es requerido.";
    if (priceError) next.totalPrice = priceError;
    setErrors(next);
    if (hasErrors(next)) return;

    const g = Number(guests);
    const departure = departureId === "none" ? null : departureId;
    try {
      if (booking) {
        await dispatch(
          updateBooking({
            id: booking.id,
            input: {
              guests: g,
              totalPrice: totalPrice.trim(),
              status,
              departureId: departure,
            },
          }),
        ).unwrap();
        toast.success("Reserva actualizada con éxito");
      } else {
        await dispatch(
          createBooking({
            tourId,
            userId: userId.trim(),
            guests: g,
            totalPrice: totalPrice.trim(),
            status,
            departureId: departure,
          }),
        ).unwrap();
        toast.success("Reserva creada con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!booking && (
        <>
          <FormSelect
            id="booking-tour"
            label="Tour"
            required
            value={tourId}
            onValueChange={handleTourChange}
            placeholder="Selecciona un tour"
            options={
              tours.length === 0
                ? [
                    {
                      value: "none",
                      label: "Sin tours disponibles",
                      disabled: true,
                    },
                  ]
                : tours.map((tour) => ({
                    value: tour.id,
                    label: `${tour.title} — ${formatPrice(tour.price)}`,
                  }))
            }
            error={errors.tourId}
          />

          <TextInput
            id="booking-user"
            label="Usuario (ID o correo)"
            required
            value={userId}
            onChange={(event) => {
              setUserId(event.target.value);
              clearError("userId");
            }}
            placeholder="p. ej. maria@correo.com"
            error={errors.userId}
          />
        </>
      )}

      {booking && (
        <p className="text-sm text-muted-foreground">
          Reserva #{shortId(booking.id)} · el tour y el usuario no se pueden
          cambiar.
        </p>
      )}

      <FormSelect
        id="booking-departure"
        label="Salida / fecha (opcional)"
        value={departureId}
        onValueChange={setDepartureId}
        disabled={!tourId || tourDepartures.length === 0}
        placeholder={
          !tourId
            ? "Primero elige un tour"
            : tourDepartures.length === 0
              ? "Este tour no tiene fechas"
              : "Sin salida asignada"
        }
        options={[
          { value: "none", label: "Sin salida asignada" },
          ...tourDepartures.map((item) => ({
            value: item.id,
            label: formatDepartureDateTime(item),
          })),
        ]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          id="booking-guests"
          label="Personas"
          required
          type="number"
          min={1}
          step={1}
          value={guests}
          onChange={(event) => {
            setGuests(event.target.value);
            clearError("guests");
          }}
          error={errors.guests}
        />
        <TextInput
          id="booking-total"
          label="Total (USD)"
          required
          value={totalPrice}
          onChange={(event) => {
            setTotalPrice(event.target.value);
            clearError("totalPrice");
          }}
          inputMode="decimal"
          error={errors.totalPrice}
        />
      </div>

      {selectedTour && expected !== null ? (
        <div className="space-y-2 rounded-lg border bg-muted/40 px-4 py-3 text-sm">
          <p className="text-muted-foreground">
            Esperado: {formatPrice(expected)}{" "}
            <span className="text-xs">
              ({formatPrice(selectedTour.price)} × {guests}{" "}
              {Number(guests) === 1 ? "persona" : "personas"}
              {selectedDeparture?.priceOverride
                ? " · precio especial de la salida"
                : ""}
              )
            </span>
          </p>
          {entered === null ? (
            <p>Escribe el total cobrado para comparar.</p>
          ) : expected - entered > 0.005 ? (
            <p className="font-medium text-amber-700">
              Faltan {formatPrice(expected - entered)} · quedará
              Incompleta.
            </p>
          ) : entered - expected > 0.005 ? (
            <p className="font-medium text-blue-700">
              Excede por {formatPrice(entered - expected)}.
            </p>
          ) : (
            <p className="font-medium text-emerald-700">
              Completo · cubre el precio del tour.
            </p>
          )}
          {entered !== expected ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setTotalPrice(String(expected))}
            >
              Usar {formatPrice(expected)}
            </Button>
          ) : null}
        </div>
      ) : null}

      <FormSelect
        id="booking-status"
        label="Estado"
        value={status}
        onValueChange={(value) => setStatus(value as BookingStatus)}
        options={[
          { value: "pending", label: "Pendiente" },
          { value: "paid", label: "Pagada" },
          { value: "cancelled", label: "Cancelada" },
        ]}
      />

      <FormError message={saveError} />

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
