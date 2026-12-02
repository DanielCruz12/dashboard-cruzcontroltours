"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/form";
import { Protocol } from "@/services/protocol-service";
import { Tour } from "@/services/tour-service";

type ProtocolDuplicateDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  protocol: Protocol | null;
  tours: Tour[];
  saving: boolean;
  onConfirm: (tourId: string) => void;
};

export function ProtocolDuplicateDialog({
  open,
  onOpenChange,
  protocol,
  tours,
  saving,
  onConfirm,
}: ProtocolDuplicateDialogProps) {
  const [tourId, setTourId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const currentTour = tours.find((tour) => tour.id === protocol?.tourId);

  const handleConfirm = () => {
    if (!tourId) {
      setError("Debes seleccionar el tour de la copia.");
      return;
    }
    setError(null);
    onConfirm(tourId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Duplicar protocolo</DialogTitle>
          <DialogDescription>
            {protocol ? (
              <>
                Se creará una copia de «{protocol.title}»
                {currentTour ? ` (tour actual: ${currentTour.title})` : ""}
                . Elige el tour de la copia.
              </>
            ) : (
              "Elige el tour de la copia."
            )}
          </DialogDescription>
        </DialogHeader>
        <FormSelect
          id="duplicate-tour"
          label="Tour de la copia"
          required
          value={tourId}
          onValueChange={(value) => {
            setTourId(value);
            setError(null);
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
          error={error}
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={saving}>
            {saving ? "Duplicando…" : "Duplicar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
