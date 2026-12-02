"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VehicleForm } from "@/features/vehicle/components/vehicle-table/vehicle-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/vehiclesSlice";
import { getVehicle, Vehicle } from "@/services/vehicle-service";
import { toErrorMessage } from "@/lib/api-client";

export default function EditVehiclePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const vehicleId = params.id;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

  useEffect(() => {
    if (!vehicleId) {
      setLoading(false);
      setError("Vehículo no válido.");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getVehicle(vehicleId)
      .then((data) => {
        if (!cancelled) setVehicle(data);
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
  }, [vehicleId]);

  const back = () => router.push("/panel/vehiculos");

  return (
    <RequireRole allow={["superadmin", "admin"]} fallback="/panel/vehiculos">
      <PageContainer>
        <div className="flex w-full flex-1 flex-col space-y-4 p-4">
          <div className="flex flex-col items-start gap-2">
            <Link
              href="/panel/vehiculos"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Volver
            </Link>
            <Heading
              title="Editar vehículo"
              description="Modifica los datos del vehículo y guarda los cambios."
            />
          </div>

          {loading && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Cargando vehículo…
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

          {!loading && !error && vehicle && (
            <Card className="w-full">
              <CardContent className="pt-6">
                <VehicleForm vehicle={vehicle} onSuccess={back} onCancel={back} />
              </CardContent>
            </Card>
          )}
        </div>
      </PageContainer>
    </RequireRole>
  );
}
