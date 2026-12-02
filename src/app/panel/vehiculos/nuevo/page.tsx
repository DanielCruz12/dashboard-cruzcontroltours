"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Card, CardContent } from "@/components/ui/card";
import { VehicleForm } from "@/features/vehicle/components/vehicle-table/vehicle-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/vehiclesSlice";

export default function NewVehiclePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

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
              title="Crear vehículo"
              description="Completa los datos del nuevo vehículo."
            />
          </div>
          <Card className="w-full">
            <CardContent className="pt-6">
              <VehicleForm vehicle={null} onSuccess={back} onCancel={back} />
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </RequireRole>
  );
}
