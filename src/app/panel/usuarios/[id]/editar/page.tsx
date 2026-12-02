"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UserForm } from "@/features/user/components/user-table/user-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/usersSlice";
import { getUser, PanelUser } from "@/services/user-service";
import { toErrorMessage } from "@/lib/api-client";

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const userId = params.id;

  const [user, setUser] = useState<PanelUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      setError("Usuario no válido.");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getUser(userId)
      .then((data) => {
        if (!cancelled) setUser(data);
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
  }, [userId]);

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
              title="Editar usuario"
              description="Modifica los datos del usuario y guarda los cambios."
            />
          </div>

          {loading && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Cargando usuario…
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

          {!loading && !error && user && (
            <Card className="w-full">
              <CardContent className="pt-6">
                <UserForm user={user} onSuccess={back} onCancel={back} />
              </CardContent>
            </Card>
          )}
        </div>
      </PageContainer>
    </RequireRole>
  );
}
