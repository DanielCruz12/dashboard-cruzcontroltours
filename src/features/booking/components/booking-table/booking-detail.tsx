"use client";

import moment from "moment";
import "moment/locale/es";
import {
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DetailSection } from "@/components/detail-drawer";
import { shortId } from "@/lib/utils";
import { Booking, BookingStatus } from "@/services/booking-service";
import {
  Departure,
  formatDepartureDateTime,
} from "@/services/departure-service";
import { Tour } from "@/services/tour-service";
import {
  formatPrice,
  getPaymentInfo,
  PaymentState,
} from "../../lib/payment";

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pendiente",
  paid: "Pagada",
  cancelled: "Cancelada",
};

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "border-transparent bg-amber-100 text-amber-900 hover:bg-amber-100",
  paid: "border-transparent bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
  cancelled: "border-transparent bg-red-100 text-red-900 hover:bg-red-100",
};

const PAYMENT_HEADLINE: Record<
  PaymentState,
  { icon: typeof CheckCircle2; text: string; className: string; bar: string }
> = {
  complete: {
    icon: CheckCircle2,
    text: "Pago completo",
    className: "text-emerald-700",
    bar: "bg-emerald-500",
  },
  incomplete: {
    icon: AlertTriangle,
    text: "Pago incompleto",
    className: "text-amber-700",
    bar: "bg-amber-500",
  },
  overpaid: {
    icon: TrendingUp,
    text: "Pagó de más",
    className: "text-blue-700",
    bar: "bg-blue-500",
  },
  "no-tour": {
    icon: MinusCircle,
    text: "Sin precio de referencia",
    className: "text-muted-foreground",
    bar: "bg-muted-foreground",
  },
  cancelled: {
    icon: MinusCircle,
    text: "Reserva cancelada",
    className: "text-muted-foreground",
    bar: "bg-muted-foreground",
  },
};

type DetailData = {
  booking: Booking;
  tour?: Tour;
  departure?: Departure;
};

/** Titular del pago + barra registrado/esperado (va sobre las secciones). */
export function BookingPaymentSummary({ booking, tour, departure }: DetailData) {
  const info = getPaymentInfo(booking, tour, departure);
  const headline = PAYMENT_HEADLINE[info.state];
  const HeadlineIcon = headline.icon;

  return (
    <div className="rounded-2xl border border-border p-4">
      <div className="flex items-center gap-2">
        <HeadlineIcon className={`h-5 w-5 ${headline.className}`} />
        <p className={`text-base font-semibold ${headline.className}`}>
          {headline.text}
          {info.state === "incomplete"
            ? ` · faltan ${formatPrice(info.missing)}`
            : null}
          {info.state === "overpaid"
            ? ` · ${formatPrice(info.extra)} de más`
            : null}
        </p>
      </div>
      {info.expected !== null ? (
        <div className="mt-3 space-y-2">
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${headline.bar}`}
              style={{ width: `${info.percent}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {formatPrice(info.registered)} registrados de{" "}
            {formatPrice(info.expected)} esperados
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function bookingSections({
  booking,
  tour,
  departure,
}: DetailData): DetailSection[] {
  const info = getPaymentInfo(booking, tour, departure);

  return [
    {
      title: "Reserva",
      rows: [
        {
          label: "Tour",
          value: tour ? (
            <>
              {tour.title}{" "}
              <span className="text-muted-foreground">
                ({formatPrice(tour.price)} por persona)
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">
              Eliminado (#{shortId(booking.tourId)})
            </span>
          ),
        },
        { label: "Usuario", value: booking.userId },
        {
          label: "Personas",
          value: `${booking.guests} ${booking.guests === 1 ? "persona" : "personas"}`,
        },
        {
          label: "Salida",
          value: departure ? (
            formatDepartureDateTime(departure)
          ) : (
            <span className="text-muted-foreground">Sin asignar</span>
          ),
        },
        {
          label: "Estado",
          value: (
            <Badge className={STATUS_STYLES[booking.status]}>
              {STATUS_LABEL[booking.status]}
            </Badge>
          ),
        },
      ],
    },
    {
      title: "Pago",
      rows: [
        {
          label: "Esperado",
          value:
            info.expected !== null && info.unitPrice !== null ? (
              <>
                {formatPrice(info.expected)}{" "}
                <span className="text-muted-foreground">
                  ({formatPrice(info.unitPrice)} × {booking.guests}{" "}
                  {booking.guests === 1 ? "persona" : "personas"}
                  {info.fromDeparture ? " · precio de la salida" : ""})
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">
                No se puede calcular: el tour ya no existe.
              </span>
            ),
        },
        {
          label: "Registrado",
          value: (
            <span className="font-medium">{formatPrice(info.registered)}</span>
          ),
        },
        ...(info.state === "incomplete"
          ? [
              {
                label: "Faltan",
                value: (
                  <span className="font-semibold text-amber-700">
                    {formatPrice(info.missing)}
                  </span>
                ),
              },
            ]
          : []),
        ...(info.state === "overpaid"
          ? [
              {
                label: "De más",
                value: (
                  <span className="font-semibold text-blue-700">
                    {formatPrice(info.extra)}
                  </span>
                ),
              },
            ]
          : []),
      ],
    },
    {
      title: "Registro",
      rows: [
        {
          label: "Creada",
          value: moment(booking.createdAt).locale("es").format("LLL"),
        },
        {
          label: "ID",
          value: <span className="break-all font-mono text-xs">{booking.id}</span>,
        },
      ],
    },
  ];
}
