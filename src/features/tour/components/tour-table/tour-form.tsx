"use client";

import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FormError,
  FormSelect,
  FormTextarea,
  SwitchField,
  TextInput,
} from "@/components/form";
import {
  hasErrors,
  isPositiveInt,
  isPrice,
  required,
  useFieldErrors,
} from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createTour, updateTour } from "@/lib/store/toursSlice";
import { resolveImageUrl } from "@/lib/cloudfront";
import { useObjectUrls } from "@/hooks/use-object-urls";
import { Category } from "@/services/category-service";
import { Tour } from "@/services/tour-service";
import { uploadFiles } from "@/services/upload-service";
import { toErrorMessage } from "@/lib/api-client";
import {
  EMPTY_DEPARTURES_STATE,
  saveTourDepartures,
  TourFormDepartures,
  type TourDeparturesState,
} from "./tour-form-departures";

type TourFormProps = {
  tour: Tour | null;
  categories: Category[];
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  title?: string;
  price?: string;
  durationDays?: string;
};

function toLines(values: string[]): string {
  return values.join("\n");
}

function fromLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function TourForm({ tour, categories, onSuccess, onCancel }: TourFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.tours.saveStatus);
  const saveError = useAppSelector((state) => state.tours.saveError);

  const [title, setTitle] = useState(tour?.title ?? "");
  const [description, setDescription] = useState(tour?.description ?? "");
  const [price, setPrice] = useState(tour ? String(Number(tour.price)) : "");
  const [durationDays, setDurationDays] = useState(
    tour ? String(tour.durationDays) : "1",
  );
  const [active, setActive] = useState(tour ? tour.active : true);
  const [categoryId, setCategoryId] = useState(
    tour?.categoryId ? String(tour.categoryId) : "none",
  );
  const [keptImages, setKeptImages] = useState<string[]>(tour?.images ?? []);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [keptVideos, setKeptVideos] = useState<string[]>(tour?.videos ?? []);
  const [newVideoFiles, setNewVideoFiles] = useState<File[]>([]);
  const [reviewCriteria, setReviewCriteria] = useState(
    toLines(tour?.reviewCriteria ?? []),
  );
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();
  const [uploading, setUploading] = useState(false);
  const [savingDepartures, setSavingDepartures] = useState(false);
  const newImageUrls = useObjectUrls(newImageFiles);
  const departuresRef = useRef<TourDeparturesState>(EMPTY_DEPARTURES_STATE);
  const handleDeparturesChange = useCallback((state: TourDeparturesState) => {
    departuresRef.current = state;
  }, []);

  const saving = saveStatus === "loading" || uploading || savingDepartures;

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
    const priceError = price.trim()
      ? isPrice("Precio inválido (número positivo, máx. 2 decimales).")(price)
      : "El precio es requerido.";
    if (priceError) next.price = priceError;
    const daysError = isPositiveInt("La duración debe ser 1 día o más.")(
      durationDays,
    );
    if (daysError) next.durationDays = daysError;
    setErrors(next);
    if (hasErrors(next)) return;

    const days = Number(durationDays);
    const category = categoryId === "none" ? null : categoryId;

    setUploading(true);
    try {
      const [uploadedImages, uploadedVideos] = await Promise.all([
        newImageFiles.length > 0 ? uploadFiles(newImageFiles) : [],
        newVideoFiles.length > 0 ? uploadFiles(newVideoFiles) : [],
      ]);

      const input = {
        title: title.trim(),
        description: description.trim() || undefined,
        price: price.trim(),
        durationDays: days,
        active,
        categoryId: category,
        images: [...keptImages, ...uploadedImages.map((file) => file.url)],
        videos: [...keptVideos, ...uploadedVideos.map((file) => file.url)],
        reviewCriteria: fromLines(reviewCriteria),
      };

      let savedTour: Tour;
      if (tour) {
        savedTour = await dispatch(updateTour({ id: tour.id, input })).unwrap();
        toast.success("Tour actualizado con éxito");
      } else {
        savedTour = await dispatch(createTour(input)).unwrap();
        toast.success("Tour creado con éxito");
      }

      setSavingDepartures(true);
      try {
        await saveTourDepartures(savedTour.id, departuresRef.current);
      } catch (error) {
        toast.error(
          `Tour guardado, pero las fechas fallaron: ${toErrorMessage(error)}`,
        );
        onSuccess();
        return;
      } finally {
        setSavingDepartures(false);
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
      <TextInput
        id="tour-title"
        label="Título"
        required
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          clearError("title");
        }}
        placeholder="p. ej. Ruta de las Flores"
        error={errors.title}
      />

      <FormTextarea
        id="tour-description"
        label="Descripción (opcional)"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Qué incluye, a dónde van…"
        rows={3}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          id="tour-price"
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
        <TextInput
          id="tour-duration"
          label="Duración (días)"
          required
          type="number"
          min={1}
          step={1}
          value={durationDays}
          onChange={(event) => {
            setDurationDays(event.target.value);
            clearError("durationDays");
          }}
          error={errors.durationDays}
        />
      </div>

      <FormSelect
        id="tour-category"
        label="Categoría (opcional)"
        value={categoryId}
        onValueChange={setCategoryId}
        placeholder="Selecciona una categoría"
        options={[
          { value: "none", label: "Ninguna" },
          ...categories.map((category) => ({
            value: String(category.id),
            label: category.name,
          })),
        ]}
      />

      <Field label="Imágenes" htmlFor="tour-images">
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
          id="tour-images"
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

      <Field label="Videos" htmlFor="tour-videos">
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
          id="tour-videos"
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

      <FormTextarea
        id="tour-criteria"
        label="Criterios de reseña (uno por línea)"
        value={reviewCriteria}
        onChange={(event) => setReviewCriteria(event.target.value)}
        placeholder="Guía&#10;Transporte&#10;Comida"
        rows={3}
      />

      <TourFormDepartures
        tour={tour}
        tourPrice={price}
        onChange={handleDeparturesChange}
      />

      <SwitchField
        id="tour-active"
        label="Activo"
        checked={active}
        onCheckedChange={setActive}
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
          {uploading
            ? "Subiendo archivos…"
            : saving
              ? "Guardando…"
              : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
