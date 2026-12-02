"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import DatePicker from "@/components/ui/date-picker";
import {
  FormError,
  FormTextarea,
  TextInput,
  todayISO,
} from "@/components/form";
import {
  hasErrors,
  isEmail,
  isPastOrTodayDate,
  maxLength,
  required,
  useFieldErrors,
} from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createCustomer } from "@/lib/store/customersSlice";
import { toErrorMessage } from "@/lib/api-client";

type CustomerFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  nombre?: string;
  telefono?: string;
  telefonoSecundario?: string;
  fechaNacimiento?: string;
  correo?: string;
};

export function CustomerForm({ onSuccess, onCancel }: CustomerFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.customers.saveStatus);
  const saveError = useAppSelector((state) => state.customers.saveError);

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [telefonoSecundario, setTelefonoSecundario] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();

  const saving = saveStatus === "loading";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const nombreError = required("El nombre es requerido.")(nombre);
    if (nombreError) next.nombre = nombreError;
    const telefonoError = required("El teléfono es requerido.")(telefono);
    if (telefonoError) next.telefono = telefonoError;
    const secundarioError = maxLength(50)(telefonoSecundario);
    if (secundarioError) next.telefonoSecundario = secundarioError;
    const fechaError = isPastOrTodayDate({
      message: "La fecha de nacimiento no puede ser futura.",
      invalidMessage: "Usa el formato AAAA-MM-DD.",
    })(fechaNacimiento);
    if (fechaError) next.fechaNacimiento = fechaError;
    const correoError = correo.trim()
      ? isEmail()(correo)
      : "El correo es requerido.";
    if (correoError) next.correo = correoError;
    setErrors(next);
    if (hasErrors(next)) return;

    try {
      await dispatch(
        createCustomer({
          nombre: nombre.trim(),
          telefono: telefono.trim(),
          telefonoSecundario: telefonoSecundario.trim() || undefined,
          fechaNacimiento: fechaNacimiento || undefined,
          correo: correo.trim(),
          mensaje: mensaje.trim() || undefined,
        }),
      ).unwrap();
      toast.success("Cliente creado con éxito");
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextInput
        id="customer-nombre"
        label="Nombre"
        required
        value={nombre}
        onChange={(event) => {
          setNombre(event.target.value);
          clearError("nombre");
        }}
        placeholder="p. ej. María Pérez"
        error={errors.nombre}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          id="customer-telefono"
          label="Teléfono"
          required
          value={telefono}
          onChange={(event) => {
            setTelefono(event.target.value);
            clearError("telefono");
          }}
          placeholder="p. ej. +503 7000 0000"
          error={errors.telefono}
        />
        <TextInput
          id="customer-telefono-secundario"
          label="Teléfono secundario (opcional)"
          value={telefonoSecundario}
          onChange={(event) => {
            setTelefonoSecundario(event.target.value);
            clearError("telefonoSecundario");
          }}
          placeholder="p. ej. +503 7000 0001"
          error={errors.telefonoSecundario}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DatePicker
          id="customer-fecha-nacimiento"
          label="Fecha de nacimiento (opcional)"
          value={fechaNacimiento}
          max={todayISO()}
          onChange={(value) => {
            setFechaNacimiento(value);
            clearError("fechaNacimiento");
          }}
          error={errors.fechaNacimiento}
        />
        <TextInput
          id="customer-correo"
          label="Correo"
          required
          type="email"
          value={correo}
          onChange={(event) => {
            setCorreo(event.target.value);
            clearError("correo");
          }}
          placeholder="p. ej. maria@correo.com"
          error={errors.correo}
        />
      </div>

      <FormTextarea
        id="customer-mensaje"
        label="Mensaje (opcional)"
        value={mensaje}
        onChange={(event) => setMensaje(event.target.value)}
        placeholder="Notas sobre el cliente…"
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
