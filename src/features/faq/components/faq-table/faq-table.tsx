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
import { fetchFaqs, removeFaq } from "@/lib/store/faqsSlice";
import { Faq } from "@/services/faq-service";
import { toErrorMessage } from "@/lib/api-client";

function faqSections(faq: Faq): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        { label: "ID", value: faq.id },
        { label: "Pregunta", value: faq.question },
        { label: "Respuesta", value: faq.answer },
        {
          label: "Estado",
          value: faq.active ? "Activo" : "Inactivo",
        },
      ],
    },
  ];
}

const FaqList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { canWrite } = useSession();
  const items = useAppSelector((state) => state.faqs.items);
  const listStatus = useAppSelector((state) => state.faqs.listStatus);
  const listError = useAppSelector((state) => state.faqs.listError);

  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchFaqs());
    }
  }, [dispatch, listStatus]);

  const openView = (faq: Faq) => {
    openDetail(faq.id);
  };

  const openEdit = (faq: Faq) => {
    router.push(`/panel/faqs/${faq.id}/editar`);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removeFaq(deleteId)).unwrap();
      toast.success("Pregunta eliminada con éxito");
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
        Cargando preguntas…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchFaqs())} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <>
      {canWrite && (
        <div className="flex justify-end">
          <Button asChild>
            <Link href="/panel/faqs/nuevo">
              <Plus className="h-4 w-4" /> Crear pregunta
            </Link>
          </Button>
        </div>
      )}
      <DataTable
        placeholder="Buscar por pregunta..."
        columns={getColumns(openView, openEdit, handleDelete, canWrite)}
        filterColumn="question"
        data={items}
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title="Detalle de la pregunta"
        subtitle="Información completa de la pregunta frecuente."
        sections={selected ? faqSections(selected) : []}
        editHref={
          selected && canWrite ? `/panel/faqs/${selected.id}/editar` : undefined
        }
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar pregunta"
        description="¿Estás seguro de que deseas eliminar esta pregunta? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default FaqList;
