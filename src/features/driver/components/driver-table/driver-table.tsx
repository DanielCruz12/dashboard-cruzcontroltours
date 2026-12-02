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
import { fetchDrivers, removeDriver } from "@/lib/store/driversSlice";
import { Driver } from "@/services/driver-service";
import { toErrorMessage } from "@/lib/api-client";

function driverSections(driver: Driver): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        { label: "ID", value: driver.id },
        { label: "Nombre", value: driver.name },
        {
          label: "Descripción",
          value: driver.description || "—",
        },
        {
          label: "Estado",
          value: driver.active ? "Activo" : "Inactivo",
        },
      ],
    },
  ];
}

const DriverList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { canWrite } = useSession();
  const items = useAppSelector((state) => state.drivers.items);
  const listStatus = useAppSelector((state) => state.drivers.listStatus);
  const listError = useAppSelector((state) => state.drivers.listError);

  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchDrivers());
    }
  }, [dispatch, listStatus]);

  const openView = (driver: Driver) => {
    openDetail(driver.id);
  };

  const openEdit = (driver: Driver) => {
    router.push(`/panel/conductores/${driver.id}/editar`);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removeDriver(deleteId)).unwrap();
      toast.success("Conductor eliminado con éxito");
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
        Cargando conductores…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchDrivers())} className="mt-4">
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
            <Link href="/panel/conductores/nuevo">
              <Plus className="h-4 w-4" /> Crear conductor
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
        title={selected?.name ?? "Detalle del conductor"}
        subtitle="Información completa del conductor."
        sections={selected ? driverSections(selected) : []}
        editHref={
          selected && canWrite
            ? `/panel/conductores/${selected.id}/editar`
            : undefined
        }
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar conductor"
        description="¿Estás seguro de que deseas eliminar este conductor? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default DriverList;
