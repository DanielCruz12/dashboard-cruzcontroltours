"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { getColumns } from "./column";
import { useSession } from "@/lib/session";
import { DataTable } from "@/components/ui/table/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  DetailDrawer,
  type DetailSection,
} from "@/components/detail-drawer";
import { useDetailParam } from "@/hooks/use-detail-param";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  fetchCategories,
  removeCategory,
} from "@/lib/store/categoriesSlice";
import { Category } from "@/services/category-service";
import { toErrorMessage } from "@/lib/api-client";

function categorySections(category: Category): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        { label: "ID", value: category.id },
        { label: "Nombre", value: category.name },
        { label: "Slug", value: category.slug },
        {
          label: "Descripción",
          value: category.description || "—",
        },
        {
          label: "Estado",
          value: category.active ? "Activo" : "Inactivo",
        },
      ],
    },
  ];
}

const CategoryList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { canWrite } = useSession();
  const items = useAppSelector((state) => state.categories.items);
  const listStatus = useAppSelector((state) => state.categories.listStatus);
  const listError = useAppSelector((state) => state.categories.listError);

  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchCategories());
    }
  }, [dispatch, listStatus]);

  const openView = (category: Category) => {
    openDetail(category.id);
  };

  const openEdit = (category: Category) => {
    router.push(`/panel/categorias/${category.id}/editar`);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removeCategory(deleteId)).unwrap();
      toast.success("Categoría eliminada con éxito");
      setDeleteId(null);
    } catch (error) {
      toast.error(toErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (listStatus === "loading" || listStatus === "idle") {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Cargando categorías…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchCategories())} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-end">
        {canWrite && (
          <Button asChild>
            <Link href="/panel/categorias/nuevo">
              <Plus className="h-4 w-4" /> Crear categoría
            </Link>
          </Button>
        )}
      </div>
      <DataTable
        placeholder="Buscar por nombre..."
        columns={getColumns(openView, openEdit, handleDelete, canWrite)}
        filterColumn="name"
        data={items}
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title={selected?.name ?? "Detalle de la categoría"}
        subtitle="Información completa de la categoría."
        sections={selected ? categorySections(selected) : []}
        editHref={
          selected && canWrite
            ? `/panel/categorias/${selected.id}/editar`
            : undefined
        }
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar categoría"
        description="¿Estás seguro de que deseas eliminar esta categoría? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default CategoryList;
