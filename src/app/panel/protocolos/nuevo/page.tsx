"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Card, CardContent } from "@/components/ui/card";
import { ProtocolForm } from "@/features/protocol/components/protocol-table/protocol-form";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchTours } from "@/lib/store/toursSlice";
import { resetSave } from "@/lib/store/protocolsSlice";

export default function NewProtocolPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const tours = useAppSelector((state) => state.tours.items);
  const toursStatus = useAppSelector((state) => state.tours.listStatus);

  useEffect(() => {
    dispatch(resetSave());
    if (toursStatus === "idle") {
      dispatch(fetchTours());
    }
  }, [dispatch, toursStatus]);

  const back = () => router.push("/panel/protocolos");

  return (
    <RequireRole allow={["superadmin", "admin"]} fallback="/panel/protocolos">
      <PageContainer>
        <div className="flex w-full flex-1 flex-col space-y-4 p-4">
          <div className="flex flex-col items-start gap-2">
            <Link
              href="/panel/protocolos"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Volver
            </Link>
            <Heading
              title="Crear protocolo"
              description="Completa los datos del nuevo protocolo."
            />
          </div>
          <Card className="w-full">
            <CardContent className="pt-6">
              <ProtocolForm
                protocol={null}
                tours={tours}
                onSuccess={back}
                onCancel={back}
              />
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </RequireRole>
  );
}
