"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookingForm } from "@/features/booking/components/booking-table/booking-form";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchTours } from "@/lib/store/toursSlice";
import { resetSave } from "@/lib/store/bookingsSlice";
import { getBooking, Booking } from "@/services/booking-service";
import {
  Departure,
  listDepartures,
} from "@/services/departure-service";
import { toErrorMessage } from "@/lib/api-client";

export default function EditBookingPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const tours = useAppSelector((state) => state.tours.items);
  const toursStatus = useAppSelector((state) => state.tours.listStatus);
  const [departures, setDepartures] = useState<Departure[]>([]);

  const bookingId = params.id;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dispatch(resetSave());
    if (toursStatus === "idle") {
      dispatch(fetchTours());
    }
  }, [dispatch, toursStatus]);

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

  useEffect(() => {
    if (!bookingId) {
      setLoading(false);
      setError("Reserva no válida.");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getBooking(bookingId)
      .then((data) => {
        if (!cancelled) setBooking(data);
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
  }, [bookingId]);

  const back = () => router.push("/panel/reservas");

  return (
    <RequireRole allow={["superadmin", "admin"]} fallback="/panel/reservas">
      <PageContainer>
        <div className="flex w-full flex-1 flex-col space-y-4 p-4">
          <div className="flex flex-col items-start gap-2">
            <Link
              href="/panel/reservas"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Volver
            </Link>
            <Heading
              title="Editar reserva"
              description="Modifica los datos de la reserva y guarda los cambios."
            />
          </div>

          {loading && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Cargando reserva…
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

          {!loading && !error && booking && (
            <Card className="w-full">
              <CardContent className="pt-6">
                <BookingForm
                  booking={booking}
                  tours={tours}
                  departures={departures}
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
