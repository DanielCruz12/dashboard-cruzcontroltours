"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { formatPrice, getColumns } from "./column";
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
import { fetchVehicles, removeVehicle } from "@/lib/store/vehiclesSlice";
import { Vehicle } from "@/services/vehicle-service";
import { toErrorMessage } from "@/lib/api-client";

function vehicleSections(vehicle: Vehicle): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        { label: "ID", value: vehicle.id },
        { label: "Título", value: vehicle.title },
        { label: "Alias", value: vehicle.alias },
        { label: "Precio", value: formatPrice(vehicle.price) },
        {
          label: "Descripción",
          value: vehicle.description || "—",
        },
        {
          label: "Imágenes",
          value:
            vehicle.images.length > 0
              ? `${vehicle.images.length} archivo(s)`
              : "—",
        },
        {
          label: "Videos",
          value:
            vehicle.videos.length > 0
              ? `${vehicle.videos.length} archivo(s)`
              : "—",
        },
      ],
    },
  ];
}

const VehicleList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { canWrite } = useSession();
  const items = useAppSelector((state) => state.vehicles.items);
  const listStatus = useAppSelector((state) => state.vehicles.listStatus);
  const listError = useAppSelector((state) => state.vehicles.listError);

  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchVehicles());
    }
  }, [dispatch, listStatus]);

  const openView = (vehicle: Vehicle) => {
    openDetail(vehicle.id);
  };

  const openEdit = (vehicle: Vehicle) => {
    router.push(`/panel/vehiculos/${vehicle.id}/editar`);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removeVehicle(deleteId)).unwrap();
      toast.success("Vehículo eliminado con éxito");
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
        Cargando vehículos…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchVehicles())} className="mt-4">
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
            <Link href="/panel/vehiculos/nuevo">
              <Plus className="h-4 w-4" /> Crear vehículo
            </Link>
          </Button>
        )}
      </div>
      <DataTable
        placeholder="Buscar por alias..."
        columns={getColumns(openView, openEdit, handleDelete, canWrite)}
        filterColumn="alias"
        data={items}
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title={selected?.alias ?? "Detalle del vehículo"}
        subtitle="Información completa del vehículo."
        sections={selected ? vehicleSections(selected) : []}
        editHref={
          selected && canWrite
            ? `/panel/vehiculos/${selected.id}/editar`
            : undefined
        }
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar vehículo"
        description="¿Estás seguro de que deseas eliminar este vehículo? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default VehicleList;
