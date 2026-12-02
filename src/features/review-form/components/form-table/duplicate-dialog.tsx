"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormSelect, TextInput } from "@/components/form";
import {
  hasErrors,
  required,
  requiredSelect,
  useFieldErrors,
} from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchTours } from "@/lib/store/toursSlice";
import { fetchForms } from "@/lib/store/reviewFormsSlice";
import {
  copyText,
  duplicateForm,
  reviewLinkFor,
  ReviewFormListItem,
} from "@/services/review-form-service";
import { toErrorMessage } from "@/lib/api-client";

type DuplicateDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: ReviewFormListItem | null;
};

export function DuplicateDialog({
  open,
  onOpenChange,
  form,
}: DuplicateDialogProps) {
  const dispatch = useAppDispatch();
  const tours = useAppSelector((state) => state.tours.items);
  const toursStatus = useAppSelector((state) => state.tours.listStatus);

  const [tourId, setTourId] = useState("");
  const [title, setTitle] = useState(
    form ? `Copia de ${form.title}` : "",
  );
  const { errors, setErrors, clearError } = useFieldErrors<{
    tourId?: string;
    title?: string;
  }>();
  const [conflict, setConflict] = useState<string | null>(null);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (toursStatus === "idle") dispatch(fetchTours());
  }, [dispatch, toursStatus]);

  if (!form) return null;

  const runDuplicate = async (deactivateExisting: boolean) => {
    const next: { tourId?: string; title?: string } = {};
    const tourError = requiredSelect("Elige el tour destino.")(tourId);
    if (tourError) next.tourId = tourError;
    const titleError = required("El título es requerido.")(title);
    if (titleError) next.title = titleError;
    setErrors(next);
    if (hasErrors(next)) return;
    setWorking(true);
    try {
      const created = await duplicateForm(form.id, {
        tourId: tourId,
        title: title.trim(),
        deactivateExisting,
      });
      setConflict(null);
      setNewToken(created.token);
      dispatch(fetchForms(undefined));
      toast.success("Formulario duplicado");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const existing = (
          err.response.data as {
            existingForm?: { title?: string };
          }
        ).existingForm;
        setConflict(
          existing?.title
            ? `Ese tour ya tiene un formulario activo (“${existing.title}”).`
            : "Ese tour ya tiene un formulario activo.",
        );
      } else {
        toast.error(toErrorMessage(err));
      }
    } finally {
      setWorking(false);
    }
  };

  const handleCopy = async () => {
    if (!newToken) return;
    const ok = await copyText(reviewLinkFor(newToken));
    if (ok) toast.success("Link copiado");
    else toast.error("No se pudo copiar el link");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Duplicar formulario</DialogTitle>
          <DialogDescription>
            Se copian las preguntas (orden y tipo) a otro tour, con un link
            nuevo. Las respuestas no se copian.
          </DialogDescription>
        </DialogHeader>

        {newToken ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Listo. Este es el link del nuevo formulario:
            </p>
            <p className="break-all rounded-md bg-muted px-3 py-2 text-sm font-medium">
              {reviewLinkFor(newToken)}
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cerrar
              </Button>
              <Button type="button" onClick={handleCopy}>
                Copiar link
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <FormSelect
              id="dup-tour"
              label="Tour destino"
              required
              value={tourId}
              onValueChange={(value) => {
                setTourId(value);
                clearError("tourId");
              }}
              placeholder="Elige un tour"
              options={tours.map((tour) => ({
                value: String(tour.id),
                label: tour.title,
              }))}
              error={errors.tourId}
            />

            <TextInput
              id="dup-title"
              label="Título"
              required
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                clearError("title");
              }}
              placeholder={`Copia de ${form.title}`}
              error={errors.title}
            />

            {conflict && (
              <div className="space-y-3 rounded-md border border-amber-300 bg-amber-50 p-4">
                <p className="text-sm font-medium text-amber-900">{conflict}</p>
                <p className="text-sm text-amber-800">
                  ¿Desactivar el anterior y continuar?
                </p>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={working}
                    onClick={() => setConflict(null)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    disabled={working}
                    onClick={() => runDuplicate(true)}
                  >
                    {working ? "Duplicando…" : "Desactivar y duplicar"}
                  </Button>
                </div>
              </div>
            )}

            {!conflict && (
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={working}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  disabled={working}
                  onClick={() => runDuplicate(false)}
                >
                  {working ? "Duplicando…" : "Duplicar"}
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
