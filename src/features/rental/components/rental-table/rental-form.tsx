"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import DatePicker from "@/components/ui/date-picker";
import TimePicker from "@/components/ui/time-picker";
import {
  FormError,
  FormSelect,
  FormTextarea,
  TextInput,
} from "@/components/form";
import {
  hasErrors,
  isDateString,
  isTimeString,
  required,
  runValidators,
  useFieldErrors,
} from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createRental, updateRental } from "@/lib/store/rentalsSlice";
import { fetchDrivers } from "@/lib/store/driversSlice";
import { fetchVehicles } from "@/lib/store/vehiclesSlice";
import { Rental, RentalStatus } from "@/services/rental-service";
import { STATUS_LABELS } from "./column";
import { toErrorMessage } from "@/lib/api-client";

type RentalFormProps = {
  rental: Rental | null;
  onSuccess: () => void;
  onCancel: () => void;
};

const STATUSES: RentalStatus[] = [
  "pending",
  "paid",
  "en_route",
  "completed",
  "cancelled",
];

const NONE = "none";

type FieldErrors = {
  date?: string;
  time?: string;
  returnDate?: string;
  customerName?: string;
  pickupPlace?: string;
  destination?: string;
};

export function RentalForm({ rental, onSuccess, onCancel }: RentalFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.rentals.saveStatus);
  const saveError = useAppSelector((state) => state.rentals.saveError);
  const drivers = useAppSelector((state) => state.drivers.items);
  const driversStatus = useAppSelector((state) => state.drivers.listStatus);
  const vehicles = useAppSelector((state) => state.vehicles.items);
  const vehiclesStatus = useAppSelector((state) => state.vehicles.listStatus);

  const [date, setDate] = useState(rental?.date ?? "");
  const [time, setTime] = useState(rental ? rental.time.slice(0, 5) : "");
  const [status, setStatus] = useState<RentalStatus>(
    rental?.status ?? "pending",
  );
  const [returnDate, setReturnDate] = useState(rental?.returnDate ?? "");
  const [customerName, setCustomerName] = useState(
    rental?.customerName ?? "",
  );
  const [flightInfo, setFlightInfo] = useState(rental?.flightInfo ?? "");
  const [pickupPlace, setPickupPlace] = useState(rental?.pickupPlace ?? "");
  const [destination, setDestination] = useState(rental?.destination ?? "");
  const [driverId, setDriverId] = useState(rental?.driverId ?? NONE);
  const [vehicleId, setVehicleId] = useState(rental?.vehicleId ?? NONE);
  const [notes, setNotes] = useState(rental?.notes ?? "");
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();

  useEffect(() => {
    if (driversStatus === "idle") dispatch(fetchDrivers());
  }, [dispatch, driversStatus]);

  useEffect(() => {
    if (vehiclesStatus === "idle") dispatch(fetchVehicles());
  }, [dispatch, vehiclesStatus]);

  const saving = saveStatus === "loading";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const dateError = isDateString("Fecha inválida (AAAA-MM-DD).")(date);
    if (dateError) next.date = dateError;
    const timeError = isTimeString("Hora inválida (HH:MM).")(time);
    if (timeError) next.time = timeError;
    const returnError = runValidators(
      returnDate,
      [isDateString("Fecha de retorno inválida (AAAA-MM-DD).")],
      true,
    );
    if (returnError) next.returnDate = returnError;
    const customerError = required("El cliente es requerido.")(customerName);
    if (customerError) next.customerName = customerError;
    const pickupError = required("El lugar de recogida es requerido.")(
      pickupPlace,
    );
    if (pickupError) next.pickupPlace = pickupError;
    const destinationError = required("El destino es requerido.")(destination);
    if (destinationError) next.destination = destinationError;
    setErrors(next);
    if (hasErrors(next)) return;

    const input = {
      date: date.trim(),
      time: time.trim(),
      status,
      returnDate: returnDate.trim() || null,
      customerName: customerName.trim(),
      flightInfo: flightInfo.trim() || null,
      pickupPlace: pickupPlace.trim(),
      destination: destination.trim(),
      driverId: driverId === NONE ? null : driverId,
      vehicleId: vehicleId === NONE ? null : vehicleId,
      notes: notes.trim() || null,
    };

    try {
      if (rental) {
        await dispatch(updateRental({ id: rental.id, input })).unwrap();
        toast.success("Despacho actualizado con éxito");
      } else {
        await dispatch(createRental(input)).unwrap();
        toast.success("Despacho creado con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DatePicker
          id="rental-date"
          label="Fecha"
          required
          value={date}
          onChange={(value) => {
            setDate(value);
            clearError("date");
          }}
          error={errors.date}
        />
        <TimePicker
          id="rental-time"
          label="Hora"
          required
          value={time}
          minuteStep={1}
          onChange={(value) => {
            setTime(value);
            clearError("time");
          }}
          error={errors.time}
        />
        <FormSelect
          id="rental-status"
          label="Estado"
          value={status}
          onValueChange={(value) => setStatus(value as RentalStatus)}
          options={STATUSES.map((value) => ({
            value,
            label: STATUS_LABELS[value],
          }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DatePicker
          id="rental-return-date"
          label="Fecha de retorno"
          value={returnDate}
          onChange={(value) => {
            setReturnDate(value);
            clearError("returnDate");
          }}
          error={errors.returnDate}
        />
        <TextInput
          id="rental-customer"
          label="Cliente"
          required
          value={customerName}
          onChange={(event) => {
            setCustomerName(event.target.value);
            clearError("customerName");
          }}
          placeholder="p. ej. María Pérez"
          error={errors.customerName}
        />
      </div>

      <TextInput
        id="rental-flight"
        label="Vuelo"
        value={flightInfo}
        onChange={(event) => setFlightInfo(event.target.value)}
        placeholder="p. ej. AV 456 · 14:30"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          id="rental-pickup"
          label="Recogida"
          required
          value={pickupPlace}
          onChange={(event) => {
            setPickupPlace(event.target.value);
            clearError("pickupPlace");
          }}
          placeholder="p. ej. Aeropuerto SAL"
          error={errors.pickupPlace}
        />
        <TextInput
          id="rental-destination"
          label="Destino"
          required
          value={destination}
          onChange={(event) => {
            setDestination(event.target.value);
            clearError("destination");
          }}
          placeholder="p. ej. Hotel Real"
          error={errors.destination}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelect
          id="rental-driver"
          label="Conductor"
          value={driverId}
          onValueChange={setDriverId}
          placeholder="Selecciona un conductor"
          options={[
            { value: NONE, label: "Sin asignar" },
            ...drivers.map((driver) => ({
              value: driver.id,
              label: driver.active
                ? driver.name
                : `${driver.name} (inactivo)`,
            })),
          ]}
        />
        <FormSelect
          id="rental-vehicle"
          label="Vehículo"
          value={vehicleId}
          onValueChange={setVehicleId}
          placeholder="Selecciona un vehículo"
          options={[
            { value: NONE, label: "Sin asignar" },
            ...vehicles.map((vehicle) => ({
              value: vehicle.id,
              label: vehicle.alias,
            })),
          ]}
        />
      </div>

      <FormTextarea
        id="rental-notes"
        label="Notas"
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder="Indicaciones, equipaje, contacto…"
        rows={3}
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
