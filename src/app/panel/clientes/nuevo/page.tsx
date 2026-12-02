"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import { Heading } from "@/components/ui/heading";
import { Card, CardContent } from "@/components/ui/card";
import { CustomerForm } from "@/features/customer/components/customer-table/customer-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/customersSlice";

export default function NewCustomerPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

  const back = () => router.push("/panel/clientes");

  return (
    <PageContainer>
      <div className="flex w-full flex-1 flex-col space-y-4 p-4">
        <div className="flex flex-col items-start gap-2">
          <Link
            href="/panel/clientes"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            ← Volver
          </Link>
          <Heading
            title="Crear cliente"
            description="Carga manual de un cliente (los del sitio llegan solos desde el formulario de contacto)."
          />
        </div>
        <Card className="w-full">
          <CardContent className="pt-6">
            <CustomerForm onSuccess={back} onCancel={back} />
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
