"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageContainer from "@/components/layouts/page-container";
import { Heading } from "@/components/ui/heading";
import { Card, CardContent } from "@/components/ui/card";
import { BookingForm } from "@/features/booking/components/booking-table/booking-form";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchTours } from "@/lib/store/toursSlice";
import { resetSave } from "@/lib/store/bookingsSlice";
import {
  Departure,
  listDepartures,
} from "@/services/departure-service";

export default function NewBookingPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const tours = useAppSelector((state) => state.tours.items);
  const toursStatus = useAppSelector((state) => state.tours.listStatus);
  const [departures, setDepartures] = useState<Departure[]>([]);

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

  const back = () => router.push("/panel/reservas");

  return (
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
            title="Crear reserva"
            description="Carga manual de una reserva."
          />
        </div>
        <Card className="w-full">
          <CardContent className="pt-6">
            <BookingForm
              booking={null}
              tours={tours}
              departures={departures}
              onSuccess={back}
              onCancel={back}
            />
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
