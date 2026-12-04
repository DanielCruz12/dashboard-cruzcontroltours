"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { getColumns } from "./column";
import {
  BookingPaymentSummary,
  bookingSections,
} from "./booking-detail";
import { BookingSummaryCards } from "./booking-summary-cards";
import { useSession } from "@/lib/session";
import { DataTable } from "@/components/ui/table/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DetailDrawer } from "@/components/detail-drawer";
import { useDetailParam } from "@/hooks/use-detail-param";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchBookings, removeBooking } from "@/lib/store/bookingsSlice";
import { fetchTours } from "@/lib/store/toursSlice";
import { Booking } from "@/services/booking-service";
import {
  Departure,
  listDepartures,
} from "@/services/departure-service";
import { toErrorMessage } from "@/lib/api-client";

const BookingList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { canWrite } = useSession();
  const items = useAppSelector((state) => state.bookings.items);
  const listStatus = useAppSelector((state) => state.bookings.listStatus);
  const listError = useAppSelector((state) => state.bookings.listError);
  const tours = useAppSelector((state) => state.tours.items);
  const toursStatus = useAppSelector((state) => state.tours.listStatus);

  const [departures, setDepartures] = useState<Departure[]>([]);
  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const selectedTour = selected
    ? tours.find((tour) => tour.id === selected.tourId)
    : undefined;
  const selectedDeparture = selected?.departureId
    ? departures.find((item) => item.id === selected.departureId)
    : undefined;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchBookings());
    }
    if (toursStatus === "idle") {
      dispatch(fetchTours());
    }
  }, [dispatch, listStatus, toursStatus]);

  useEffect(() => {
    let active = true;
    listDepartures()
      .then((data) => {
        if (active) setDepartures(data);
      })
      .catch(() => {
        if (active) setDepartures([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const openView = (booking: Booking) => {
    openDetail(booking.id);
  };

  const openEdit = (booking: Booking) => {
    router.push(`/panel/reservas/${booking.id}/editar`);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removeBooking(deleteId)).unwrap();
      toast.success("Reserva eliminada con éxito");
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
        Cargando reservas…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchBookings())} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <>
      <BookingSummaryCards items={items} tours={tours} departures={departures} />
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/panel/reservas/nuevo">
            <Plus className="h-4 w-4" /> Crear reserva
          </Link>
        </Button>
      </div>
      <DataTable
        placeholder="Buscar por usuario..."
        columns={getColumns(
          openView,
          openEdit,
          handleDelete,
          canWrite,
          tours,
          departures,
        )}
        filterColumn="userId"
        data={items}
        tableMinWidthClassName="min-w-[1000px]"
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title={
          selected
            ? `Reserva de ${selectedTour ? selectedTour.title : "tour eliminado"}`
            : "Detalle de la reserva"
        }
        subtitle={
          selected
            ? `${selected.userId} · ${selected.guests} ${selected.guests === 1 ? "persona" : "personas"}`
            : undefined
        }
        lead={
          selected ? (
            <BookingPaymentSummary
              booking={selected}
              tour={selectedTour}
              departure={selectedDeparture}
            />
          ) : null
        }
        sections={
          selected
            ? bookingSections({
                booking: selected,
                tour: selectedTour,
                departure: selectedDeparture,
              })
            : []
        }
        editHref={
          selected && canWrite
            ? `/panel/reservas/${selected.id}/editar`
            : undefined
        }
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar reserva"
        description="¿Estás seguro de que deseas eliminar esta reserva? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default BookingList;
