"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryForm } from "@/features/category/components/category-table/category-form";
import { useAppDispatch } from "@/lib/store/hooks";
import { resetSave } from "@/lib/store/categoriesSlice";
import { getCategory, Category } from "@/services/category-service";
import { toErrorMessage } from "@/lib/api-client";

export default function EditCategoryPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const categoryId = params.id;

  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(resetSave());
  }, [dispatch]);

  useEffect(() => {
    if (!categoryId) {
      setLoading(false);
      setError("Categoría no válida.");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getCategory(categoryId)
      .then((data) => {
        if (!cancelled) setCategory(data);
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
  }, [categoryId]);

  const back = () => router.push("/panel/categorias");

  return (
    <RequireRole allow={["superadmin", "admin"]} fallback="/panel/categorias">
      <PageContainer>
        <div className="flex w-full flex-1 flex-col space-y-4 p-4">
          <div className="flex flex-col items-start gap-2">
            <Link
              href="/panel/categorias"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Volver
            </Link>
            <Heading
              title="Editar categoría"
              description="Modifica los datos de la categoría y guarda los cambios."
            />
          </div>

          {loading && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Cargando categoría…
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

          {!loading && !error && category && (
            <Card className="w-full">
              <CardContent className="pt-6">
                <CategoryForm
                  category={category}
                  onSuccess={back}
                  onCancel={back}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </PageContainer>
    </RequireRole>
  );
}
