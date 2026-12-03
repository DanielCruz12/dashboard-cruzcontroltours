"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { resolveImageUrl } from "@/lib/cloudfront";
import { useObjectUrls } from "@/hooks/use-object-urls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FormError,
  FormTextarea,
  TextInput,
} from "@/components/form";
import {
  hasErrors,
  isPrice,
  required,
  useFieldErrors,
} from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createVehicle, updateVehicle } from "@/lib/store/vehiclesSlice";
import { Vehicle } from "@/services/vehicle-service";
import { uploadFiles } from "@/services/upload-service";
import { toErrorMessage } from "@/lib/api-client";

type VehicleFormProps = {
  vehicle: Vehicle | null;
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  title?: string;
  alias?: string;
  price?: string;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function VehicleForm({
  vehicle,
  onSuccess,
  onCancel,
}: VehicleFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.vehicles.saveStatus);
  const saveError = useAppSelector((state) => state.vehicles.saveError);

  const [title, setTitle] = useState(vehicle?.title ?? "");
  const [description, setDescription] = useState(vehicle?.description ?? "");
  const [alias, setAlias] = useState(vehicle?.alias ?? "");
  const [price, setPrice] = useState(
    vehicle ? String(Number(vehicle.price)) : "",
  );
  const [keptImages, setKeptImages] = useState<string[]>(vehicle?.images ?? []);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [keptVideos, setKeptVideos] = useState<string[]>(vehicle?.videos ?? []);
  const [newVideoFiles, setNewVideoFiles] = useState<File[]>([]);
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();
  const [uploading, setUploading] = useState(false);
  const newImageUrls = useObjectUrls(newImageFiles);

  const saving = saveStatus === "loading" || uploading;

  const pickFiles = (
    event: React.ChangeEvent<HTMLInputElement>,
    add: (files: File[]) => void,
  ) => {
    add(Array.from(event.target.files ?? []));
    event.target.value = "";
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const titleError = required("El título es requerido.")(title);
    if (titleError) next.title = titleError;
    const aliasError = required("El alias es requerido.")(alias);
    if (aliasError) next.alias = aliasError;
    const priceError = price.trim()
      ? isPrice("Precio inválido (número positivo, máx. 2 decimales).")(price)
      : "El precio es requerido.";
    if (priceError) next.price = priceError;
    setErrors(next);
    if (hasErrors(next)) return;

    setUploading(true);
    try {
      const [uploadedImages, uploadedVideos] = await Promise.all([
        newImageFiles.length > 0 ? uploadFiles(newImageFiles) : [],
        newVideoFiles.length > 0 ? uploadFiles(newVideoFiles) : [],
      ]);

      const input = {
        title: title.trim(),
        description: description.trim() || null,
        alias: alias.trim(),
        price: price.trim(),
        images: [...keptImages, ...uploadedImages.map((file) => file.url)],
        videos: [...keptVideos, ...uploadedVideos.map((file) => file.url)],
      };

      if (vehicle) {
        await dispatch(updateVehicle({ id: vehicle.id, input })).unwrap();
        toast.success("Vehículo actualizado con éxito");
      } else {
        await dispatch(createVehicle(input)).unwrap();
        toast.success("Vehículo creado con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          id="vehicle-title"
          label="Título"
          required
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            clearError("title");
          }}
          placeholder="p. ej. Toyota Hiace blanca"
          error={errors.title}
        />
        <TextInput
          id="vehicle-alias"
          label="Alias"
          required
          value={alias}
          onChange={(event) => {
            setAlias(event.target.value);
            clearError("alias");
          }}
          placeholder="p. ej. Hiace-01"
          error={errors.alias}
        />
      </div>

      <FormTextarea
        id="vehicle-description"
        label="Descripción"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Capacidad, placa, color…"
        rows={3}
      />

      <TextInput
        id="vehicle-price"
        label="Precio (USD)"
        required
        value={price}
        onChange={(event) => {
          setPrice(event.target.value);
          clearError("price");
        }}
        placeholder="120.00"
        inputMode="decimal"
        error={errors.price}
      />

      <Field label="Imágenes" htmlFor="vehicle-images">
        {keptImages.length > 0 && (
          <ul className="space-y-2">
            {keptImages.map((url) => (
              <li
                key={url}
                className="flex items-center gap-3 rounded-md border p-2"
              >
                <img
                  src={resolveImageUrl(url)}
                  alt=""
                  className="size-12 shrink-0 rounded object-cover"
                />
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {url}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  aria-label="Quitar imagen"
                  onClick={() =>
                    setKeptImages((prev) => prev.filter((item) => item !== url))
                  }
                >
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        {newImageFiles.length > 0 && (
          <ul className="space-y-2">
            {newImageFiles.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center gap-3 rounded-md border border-dashed p-2"
              >
                {newImageUrls[index] && (
                  <img
                    src={newImageUrls[index]}
                    alt=""
                    className="size-12 shrink-0 rounded object-cover"
                  />
                )}
                <span className="min-w-0 flex-1 truncate text-xs">
                  {file.name}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatBytes(file.size)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  aria-label="Quitar archivo"
                  onClick={() =>
                    setNewImageFiles((prev) =>
                      prev.filter((_, i) => i !== index),
                    )
                  }
                >
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <Input
          id="vehicle-images"
          type="file"
          accept="image/*"
          multiple
          onChange={(event) =>
            pickFiles(event, (files) =>
              setNewImageFiles((prev) => [...prev, ...files]),
            )
          }
        />
      </Field>

      <Field label="Videos" htmlFor="vehicle-videos">
        {keptVideos.length > 0 && (
          <ul className="space-y-2">
            {keptVideos.map((url) => (
              <li
                key={url}
                className="flex items-center gap-3 rounded-md border p-2"
              >
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {url}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  aria-label="Quitar video"
                  onClick={() =>
                    setKeptVideos((prev) => prev.filter((item) => item !== url))
                  }
                >
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        {newVideoFiles.length > 0 && (
          <ul className="space-y-2">
            {newVideoFiles.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center gap-3 rounded-md border border-dashed p-2"
              >
                <span className="min-w-0 flex-1 truncate text-xs">
                  {file.name}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatBytes(file.size)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  aria-label="Quitar archivo"
                  onClick={() =>
                    setNewVideoFiles((prev) =>
                      prev.filter((_, i) => i !== index),
                    )
                  }
                >
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <Input
          id="vehicle-videos"
          type="file"
          accept="video/*"
          multiple
          onChange={(event) =>
            pickFiles(event, (files) =>
              setNewVideoFiles((prev) => [...prev, ...files]),
            )
          }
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
          {uploading
            ? "Subiendo archivos…"
            : saveStatus === "loading"
              ? "Guardando…"
              : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
