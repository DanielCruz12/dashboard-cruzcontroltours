"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Field,
  FormError,
  FormSelect,
  TextInput,
} from "@/components/form";
import {
  hasErrors,
  required,
  requiredSelect,
  useFieldErrors,
} from "@/lib/validation";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createProtocol, updateProtocol } from "@/lib/store/protocolsSlice";
import { Protocol } from "@/services/protocol-service";
import { Tour } from "@/services/tour-service";
import { toErrorMessage } from "@/lib/api-client";

type ProtocolFormProps = {
  protocol: Protocol | null;
  tours: Tour[];
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  tourId?: string;
  title?: string;
};

export function ProtocolForm({
  protocol,
  tours,
  onSuccess,
  onCancel,
}: ProtocolFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.protocols.saveStatus);
  const saveError = useAppSelector((state) => state.protocols.saveError);

  const [tourId, setTourId] = useState(
    protocol ? String(protocol.tourId) : "",
  );
  const [title, setTitle] = useState(protocol?.title ?? "");
  const [description, setDescription] = useState(protocol?.description ?? "");
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();

  const saving = saveStatus === "loading";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const tourError = requiredSelect("Debes seleccionar un tour.")(tourId);
    if (tourError) next.tourId = tourError;
    const titleError = required("El título es requerido.")(title);
    if (titleError) next.title = titleError;
    setErrors(next);
    if (hasErrors(next)) return;

    const input = {
      tourId: tourId,
      title: title.trim(),
      description: description.trim() ? description : null,
    };

    try {
      if (protocol) {
        await dispatch(updateProtocol({ id: protocol.id, input })).unwrap();
        toast.success("Protocolo actualizado con éxito");
      } else {
        await dispatch(createProtocol(input)).unwrap();
        toast.success("Protocolo creado con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormSelect
        id="protocol-tour"
        label="Tour"
        required
        value={tourId}
        onValueChange={(value) => {
          setTourId(value);
          clearError("tourId");
        }}
        placeholder="Selecciona un tour"
        options={
          tours.length === 0
            ? [{ value: "none", label: "Sin tours disponibles", disabled: true }]
            : tours.map((tour) => ({
                value: String(tour.id),
                label: tour.title,
              }))
        }
        error={errors.tourId}
      />

      <TextInput
        id="protocol-title"
        label="Título"
        required
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          clearError("title");
        }}
        placeholder="p. ej. Protocolo de seguridad acuática"
        error={errors.title}
      />

      <Field label="Descripción (opcional)" htmlFor="protocol-description">
        <RichTextEditor
          id="protocol-description"
          value={description}
          onChange={setDescription}
        />
      </Field>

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
