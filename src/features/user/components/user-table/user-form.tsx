"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { FormError, FormSelect, TextInput } from "@/components/form";
import {
  hasErrors,
  isEmail,
  minLength,
  required,
  useFieldErrors,
} from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createUser, updateUser } from "@/lib/store/usersSlice";
import { PanelUser, PanelUserInput } from "@/services/user-service";
import type { RoleName } from "@/lib/session";
import { toErrorMessage } from "@/lib/api-client";
import { ROLE_LABELS } from "./column";

type UserFormProps = {
  user: PanelUser | null;
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
};

const ROLE_OPTIONS: RoleName[] = ["admin", "host", "superadmin"];

export function UserForm({ user, onSuccess, onCancel }: UserFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.users.saveStatus);
  const saveError = useAppSelector((state) => state.users.saveError);

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RoleName>(user?.role ?? "host");
  const [active, setActive] = useState(user ? String(user.active) : "true");
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();

  const saving = saveStatus === "loading";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const nameError = required("El nombre es requerido.")(name);
    if (nameError) next.name = nameError;
    const emailError = email.trim()
      ? isEmail()(email)
      : "El correo es requerido.";
    if (emailError) next.email = emailError;
    if (!user || password.length > 0) {
      const passwordError = minLength(6)(password);
      if (passwordError) next.password = passwordError;
    }
    setErrors(next);
    if (hasErrors(next)) return;

    const input: PanelUserInput = {
      name: name.trim(),
      email: email.trim(),
      role,
      active: active === "true",
    };
    // Vacía en edición = conservar la actual.
    if (!user || password.length > 0) input.password = password;

    try {
      if (user) {
        await dispatch(updateUser({ id: user.id, input })).unwrap();
        toast.success("Usuario actualizado con éxito");
      } else {
        await dispatch(createUser(input)).unwrap();
        toast.success("Usuario creado con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextInput
        id="user-name"
        label="Nombre"
        required
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          clearError("name");
        }}
        placeholder="Nombre completo"
        error={errors.name}
      />

      <TextInput
        id="user-email"
        label="Correo"
        required
        type="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          clearError("email");
        }}
        placeholder="correo@ejemplo.com"
        error={errors.email}
      />

      {user?.role !== "superadmin" && (
        <TextInput
          id="user-password"
          label="Contraseña"
          required={!user}
          type="password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
          placeholder={
            user ? "Vacía para conservar la actual" : "Mínimo 6 caracteres"
          }
          error={errors.password}
        />
      )}

      {user?.role !== "superadmin" && (
        <FormSelect
          id="user-role"
          label="Rol"
          value={role}
          onValueChange={(value) => setRole(value as RoleName)}
          options={ROLE_OPTIONS.map((option) => ({
            value: option,
            label: ROLE_LABELS[option],
          }))}
        />
      )}

      {user !== null && (
        <FormSelect
          id="user-active"
          label="Estado"
          value={active}
          onValueChange={setActive}
          options={[
            { value: "true", label: "Activo" },
            { value: "false", label: "Inactivo" },
          ]}
        />
      )}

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
