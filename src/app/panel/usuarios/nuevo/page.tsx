"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Card, CardContent } from "@/components/ui/card";
import { UserForm } from "@/features/user/components/user-table/user-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/usersSlice";

export default function NewUserPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

  const back = () => router.push("/panel/usuarios");

  return (
    <RequireRole allow={["superadmin"]} fallback="/panel/usuarios">
      <PageContainer>
        <div className="flex w-full flex-1 flex-col space-y-4 p-4">
          <div className="flex flex-col items-start gap-2">
            <Link
              href="/panel/usuarios"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Volver
            </Link>
            <Heading
              title="Crear usuario"
              description="Completa los datos del nuevo usuario."
            />
          </div>
          <Card className="w-full">
            <CardContent className="pt-6">
              <UserForm user={null} onSuccess={back} onCancel={back} />
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </RequireRole>
  );
}
