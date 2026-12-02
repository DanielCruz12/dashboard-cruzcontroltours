"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Card, CardContent } from "@/components/ui/card";
import { FaqForm } from "@/features/faq/components/faq-table/faq-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/faqsSlice";

export default function NewFaqPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

  const back = () => router.push("/panel/faqs");

  return (
    <RequireRole allow={["superadmin", "admin"]} fallback="/panel/faqs">
      <PageContainer>
        <div className="flex w-full flex-1 flex-col space-y-4 p-4">
          <div className="flex flex-col items-start gap-2">
            <Link
              href="/panel/faqs"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Volver
            </Link>
            <Heading
              title="Crear pregunta"
              description="Completa los datos de la nueva pregunta."
            />
          </div>
          <Card className="w-full">
            <CardContent className="pt-6">
              <FaqForm faq={null} onSuccess={back} onCancel={back} />
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </RequireRole>
  );
}
