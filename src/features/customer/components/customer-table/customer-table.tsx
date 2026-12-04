"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import moment from "moment";
import "moment/locale/es";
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
import { fetchCustomers, removeCustomer } from "@/lib/store/customersSlice";
import { Customer } from "@/services/customer-service";
import { toErrorMessage } from "@/lib/api-client";

function formatBirthdate(value: string | null): string {
  if (!value) return "—";
  const parsed = moment(value, "YYYY-MM-DD", true);
  return parsed.isValid() ? parsed.locale("es").format("LL") : value;
}

function customerSections(customer: Customer): DetailSection[] {
  return [
    {
      title: "Contacto",
      rows: [
        { label: "Nombre", value: customer.nombre },
        { label: "Teléfono", value: customer.telefono },
        {
          label: "Teléfono secundario",
          value: customer.telefonoSecundario || "—",
        },
        { label: "Correo", value: customer.correo },
        {
          label: "Fecha de nacimiento",
          value: formatBirthdate(customer.fechaNacimiento),
        },
      ],
    },
    {
      title: "Mensaje",
      rows: [
        { label: "Mensaje", value: customer.mensaje || "—" },
        {
          label: "Recibido",
          value: moment(customer.createdAt).locale("es").format("LLL"),
        },
        { label: "ID", value: customer.id },
      ],
    },
  ];
}

const CustomerList = () => {
  const dispatch = useAppDispatch();
  const { canWrite } = useSession();
  const items = useAppSelector((state) => state.customers.items);
  const listStatus = useAppSelector((state) => state.customers.listStatus);
  const listError = useAppSelector((state) => state.customers.listError);

  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchCustomers());
    }
  }, [dispatch, listStatus]);

  const openView = (customer: Customer) => {
    openDetail(customer.id);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removeCustomer(deleteId)).unwrap();
      toast.success("Cliente eliminado con éxito");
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
        Cargando clientes…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchCustomers())} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/panel/clientes/nuevo">
            <Plus className="h-4 w-4" /> Crear cliente
          </Link>
        </Button>
      </div>
      <DataTable
        placeholder="Buscar por nombre..."
        columns={getColumns(handleDelete, openView, canWrite)}
        filterColumn="nombre"
        data={items}
        tableMinWidthClassName="min-w-[1000px]"
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title={selected?.nombre ?? "Detalle del cliente"}
        subtitle="Información completa del mensaje de contacto."
        sections={selected ? customerSections(selected) : []}
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar cliente"
        description="¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default CustomerList;
