"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RentalForm } from "@/features/rental/components/rental-table/rental-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/rentalsSlice";
import { getRental, Rental } from "@/services/rental-service";
import { toErrorMessage } from "@/lib/api-client";

export default function EditRentalPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const rentalId = params.id;

  const [rental, setRental] = useState<Rental | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

  useEffect(() => {
    if (!rentalId) {
      setLoading(false);
      setError("Despacho no válido.");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getRental(rentalId)
      .then((data) => {
        if (!cancelled) setRental(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(toErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [rentalId]);

  const back = () => router.push("/panel/despachos");

  return (
    <RequireRole
      allow={["superadmin", "host", "admin"]}
      fallback="/panel/despachos"
    >
      <PageContainer>
        <div className="flex w-full flex-1 flex-col space-y-4 p-4">
          <div className="flex flex-col items-start gap-2">
            <Link
              href="/panel/despachos"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Volver
            </Link>
            <Heading
              title="Editar despacho"
              description="Modifica los datos del despacho y guarda los cambios."
            />
          </div>

          {loading && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Cargando despacho…
            </p>
          )}

          {!loading && error && (
            <Card className="w-full">
              <CardContent className="p-6 text-center">
                <p className="text-sm font-medium text-red-600">{error}</p>
                <Button onClick={back} className="mt-4" variant="outline">
                  Volver al listado
                </Button>
              </CardContent>
            </Card>
          )}

          {!loading && !error && rental && (
            <Card className="w-full">
              <CardContent className="pt-6">
                <RentalForm rental={rental} onSuccess={back} onCancel={back} />
              </CardContent>
            </Card>
          )}
        </div>
      </PageContainer>
    </RequireRole>
  );
}
