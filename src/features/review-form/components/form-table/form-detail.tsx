"use client";

import moment from "moment";
import "moment/locale/es";
import { Badge } from "@/components/ui/badge";
import type { DetailSection } from "@/components/detail-drawer";
import { ReviewFormListItem } from "@/services/review-form-service";

export function formSections(form: ReviewFormListItem): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        { label: "Título", value: form.title },
        { label: "Tour", value: form.tourTitle },
        {
          label: "Estado",
          value: form.isActive ? (
            <Badge variant="default">Activo</Badge>
          ) : (
            <Badge variant="secondary">Inactivo</Badge>
          ),
        },
        { label: "Respuestas", value: form.responsesCount },
        {
          label: "Creado",
          value: moment(form.createdAt).locale("es").format("LLL"),
        },
        { label: "ID", value: form.id },
      ],
    },
  ];
}

/** Preguntas del formulario (bajo las secciones). */
export function FormDetailQuestions({
  form,
}: {
  form: ReviewFormListItem;
}) {
  return (
    <section
      aria-label="Preguntas"
      className="rounded-2xl border border-neutral-200 p-4"
    >
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Preguntas ({form.questions.length})
      </h3>
      {form.questions.length === 0 ? (
        <p className="text-sm text-neutral-500">—</p>
      ) : (
        <ol className="space-y-2">
          {form.questions.map((question, index) => (
            <li
              key={question.id}
              className={`rounded-xl border border-neutral-200 p-3 ${
                question.isActive ? "" : "opacity-50"
              }`}
            >
              <p className="text-sm font-medium text-neutral-900">
                {index + 1}. {question.label}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <Badge variant="outline">
                  {question.type === "stars" ? "Estrellas 1-5" : "Texto libre"}
                </Badge>
                {question.required && (
                  <Badge variant="outline">Obligatoria</Badge>
                )}
                {!question.isActive && (
                  <Badge variant="secondary">Inactiva</Badge>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
