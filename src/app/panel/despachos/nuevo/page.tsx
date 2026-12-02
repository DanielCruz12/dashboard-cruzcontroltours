"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Card, CardContent } from "@/components/ui/card";
import { RentalForm } from "@/features/rental/components/rental-table/rental-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/rentalsSlice";

export default function NewRentalPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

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
              title="Crear despacho"
              description="Completa los datos del nuevo despacho."
            />
          </div>
          <Card className="w-full">
            <CardContent className="pt-6">
              <RentalForm rental={null} onSuccess={back} onCancel={back} />
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </RequireRole>
  );
}
