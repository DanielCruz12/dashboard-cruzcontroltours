"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import moment from "moment";
import "moment/locale/es";
import { Plus } from "lucide-react";
import { getColumns, ROLE_LABELS } from "./column";
import { DataTable } from "@/components/ui/table/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  DetailDrawer,
  type DetailSection,
} from "@/components/detail-drawer";
import { useDetailParam } from "@/hooks/use-detail-param";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchUsers, removeUser } from "@/lib/store/usersSlice";
import { PanelUser } from "@/services/user-service";
import { toErrorMessage } from "@/lib/api-client";

function userSections(user: PanelUser): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        { label: "ID", value: user.id },
        { label: "Nombre", value: user.name },
        { label: "Correo", value: user.email },
        {
          label: "Rol",
          value: ROLE_LABELS[user.role] ?? String(user.role),
        },
        {
          label: "Estado",
          value: user.active ? "Activo" : "Inactivo",
        },
      ],
    },
    {
      title: "Registro",
      rows: [
        {
          label: "Creado",
          value: moment(user.createdAt).locale("es").format("LLL"),
        },
      ],
    },
  ];
}

const UserList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const items = useAppSelector((state) => state.users.items);
  const listStatus = useAppSelector((state) => state.users.listStatus);
  const listError = useAppSelector((state) => state.users.listError);

  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchUsers());
    }
  }, [dispatch, listStatus]);

  const openView = (user: PanelUser) => {
    openDetail(user.id);
  };

  const openEdit = (user: PanelUser) => {
    router.push(`/panel/usuarios/${user.id}/editar`);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removeUser(deleteId)).unwrap();
      toast.success("Usuario eliminado con éxito");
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
        Cargando usuarios…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchUsers())} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  const canEditSelected =
    selected !== null && selected.role !== "superadmin";

  return (
    <>
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/panel/usuarios/nuevo">
            <Plus className="h-4 w-4" /> Crear usuario
          </Link>
        </Button>
      </div>
      <DataTable
        placeholder="Buscar por nombre..."
        columns={getColumns(openView, openEdit, handleDelete)}
        filterColumn="name"
        data={items}
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title={selected?.name ?? "Detalle del usuario"}
        subtitle="Información completa del usuario."
        sections={selected ? userSections(selected) : []}
        editHref={
          canEditSelected ? `/panel/usuarios/${selected.id}/editar` : undefined
        }
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar usuario"
        description="¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default UserList;
