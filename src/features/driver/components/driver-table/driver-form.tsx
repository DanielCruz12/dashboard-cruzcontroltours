"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  FormError,
  FormSelect,
  FormTextarea,
  TextInput,
} from "@/components/form";
import { hasErrors, required, useFieldErrors } from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createDriver, updateDriver } from "@/lib/store/driversSlice";
import { Driver } from "@/services/driver-service";
import { toErrorMessage } from "@/lib/api-client";

type DriverFormProps = {
  driver: Driver | null;
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  name?: string;
};

export function DriverForm({ driver, onSuccess, onCancel }: DriverFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.drivers.saveStatus);
  const saveError = useAppSelector((state) => state.drivers.saveError);

  const [name, setName] = useState(driver?.name ?? "");
  const [description, setDescription] = useState(driver?.description ?? "");
  const [active, setActive] = useState(driver ? String(driver.active) : "true");
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();

  const saving = saveStatus === "loading";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const nameError = required("El nombre es requerido.")(name);
    if (nameError) next.name = nameError;
    setErrors(next);
    if (hasErrors(next)) return;

    const input = {
      name: name.trim(),
      description: description.trim() || null,
      active: active === "true",
    };

    try {
      if (driver) {
        await dispatch(updateDriver({ id: driver.id, input })).unwrap();
        toast.success("Conductor actualizado con éxito");
      } else {
        await dispatch(createDriver(input)).unwrap();
        toast.success("Conductor creado con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextInput
        id="driver-name"
        label="Nombre"
        required
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          clearError("name");
        }}
        placeholder="p. ej. Carlos Cruz"
        error={errors.name}
      />

      <FormTextarea
        id="driver-description"
        label="Descripción"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Teléfono, licencia, notas…"
        rows={3}
      />

      <FormSelect
        id="driver-active"
        label="Estado"
        value={active}
        onValueChange={setActive}
        options={[
          { value: "true", label: "Activo" },
          { value: "false", label: "Inactivo" },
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
