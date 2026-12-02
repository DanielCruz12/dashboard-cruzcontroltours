"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { formatPrice, getColumns } from "./column";
import { useSession } from "@/lib/session";
import { TourDepartures, tourSections } from "./tour-detail";
import { DataTable } from "@/components/ui/table/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DetailDrawer } from "@/components/detail-drawer";
import { useDetailParam } from "@/hooks/use-detail-param";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchTours, removeTour } from "@/lib/store/toursSlice";
import { fetchCategories } from "@/lib/store/categoriesSlice";
import { Tour } from "@/services/tour-service";
import {
  Departure,
  listDepartures,
} from "@/services/departure-service";
import { toErrorMessage } from "@/lib/api-client";

const TourList = () => {
  const dispatch = useAppDispatch();
  const { canWrite } = useSession();
  const router = useRouter();
  const items = useAppSelector((state) => state.tours.items);
  const listStatus = useAppSelector((state) => state.tours.listStatus);
  const listError = useAppSelector((state) => state.tours.listError);
  const categories = useAppSelector((state) => state.categories.items);
  const categoriesStatus = useAppSelector(
    (state) => state.categories.listStatus,
  );

  const [departures, setDepartures] = useState<Departure[]>([]);
  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const selectedCategory = selected
    ? categories.find((item) => item.id === selected.categoryId)
    : undefined;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDepartures = useCallback(() => {
    listDepartures()
      .then(setDepartures)
      .catch(() => setDepartures([]));
  }, []);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchTours());
    }
    if (categoriesStatus === "idle") {
      dispatch(fetchCategories());
    }
  }, [dispatch, listStatus, categoriesStatus]);

  useEffect(() => {
    fetchDepartures();
  }, [fetchDepartures]);

  const openView = (tour: Tour) => {
    openDetail(tour.id);
  };

  const openEdit = (tour: Tour) => {
    router.push(`/panel/tours/${tour.id}/editar`);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removeTour(deleteId)).unwrap();
      toast.success("Tour eliminado con éxito");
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
        Cargando tours…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchTours())} className="mt-4">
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
            <Link href="/panel/tours/nuevo">
              <Plus className="h-4 w-4" /> Crear tour
            </Link>
          </Button>
        )}
      </div>
      <DataTable
        placeholder="Buscar por título..."
        columns={getColumns(
          openView,
          openEdit,
          handleDelete,
          canWrite,
          departures,
        )}
        filterColumn="title"
        data={items}
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title={selected?.title ?? "Detalle del tour"}
        subtitle={
          selected
            ? `${formatPrice(selected.price)} por persona · ${selected.durationDays} ${selected.durationDays === 1 ? "día" : "días"} · ${selected.active ? "Activo" : "Inactivo"}`
            : undefined
        }
        sections={
          selected ? tourSections(selected, selectedCategory) : []
        }
        editHref={
          selected && canWrite
            ? `/panel/tours/${selected.id}/editar`
            : undefined
        }
      >
        {selected && (
          <TourDepartures
            tour={selected}
            departures={departures}
            canWrite={canWrite}
            onChanged={fetchDepartures}
          />
        )}
      </DetailDrawer>
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar tour"
        description="¿Estás seguro de que deseas eliminar este tour? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default TourList;
