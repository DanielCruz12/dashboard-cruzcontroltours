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
import {
  hasErrors,
  isSlug,
  required,
  useFieldErrors,
} from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createCategory, updateCategory } from "@/lib/store/categoriesSlice";
import { Category } from "@/services/category-service";
import { toErrorMessage } from "@/lib/api-client";

type CategoryFormProps = {
  category: Category | null;
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  name?: string;
  slug?: string;
};

export function CategoryForm({
  category,
  onSuccess,
  onCancel,
}: CategoryFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.categories.saveStatus);
  const saveError = useAppSelector((state) => state.categories.saveError);

  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [active, setActive] = useState(
    category ? String(category.active) : "true",
  );
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();

  const saving = saveStatus === "loading";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const nameError = required("El nombre es requerido.")(name);
    if (nameError) next.name = nameError;
    const slugError = slug.trim()
      ? isSlug()(slug)
      : "El slug es requerido.";
    if (slugError) next.slug = slugError;
    setErrors(next);
    if (hasErrors(next)) return;

    const input = {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || undefined,
      active: active === "true",
    };

    try {
      if (category) {
        await dispatch(updateCategory({ id: category.id, input })).unwrap();
        toast.success("Categoría actualizada con éxito");
      } else {
        await dispatch(createCategory(input)).unwrap();
        toast.success("Categoría creada con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextInput
        id="category-name"
        label="Nombre"
        required
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          clearError("name");
        }}
        placeholder="p. ej. Aventura"
        error={errors.name}
      />

      <TextInput
        id="category-slug"
        label="Slug"
        required
        value={slug}
        onChange={(event) => {
          setSlug(event.target.value);
          clearError("slug");
        }}
        placeholder="p. ej. aventura"
        error={errors.slug}
      />

      <FormTextarea
        id="category-description"
        label="Descripción (opcional)"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Qué agrupa esta categoría…"
        rows={3}
      />

      <FormSelect
        id="category-active"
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
