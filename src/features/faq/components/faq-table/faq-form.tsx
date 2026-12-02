"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { FormError, FormSelect, FormTextarea } from "@/components/form";
import { hasErrors, required, useFieldErrors } from "@/lib/validation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createFaq, updateFaq } from "@/lib/store/faqsSlice";
import { Faq } from "@/services/faq-service";
import { toErrorMessage } from "@/lib/api-client";

type FaqFormProps = {
  faq: Faq | null;
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  question?: string;
  answer?: string;
};

export function FaqForm({ faq, onSuccess, onCancel }: FaqFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.faqs.saveStatus);
  const saveError = useAppSelector((state) => state.faqs.saveError);

  const [question, setQuestion] = useState(faq?.question ?? "");
  const [answer, setAnswer] = useState(faq?.answer ?? "");
  const [active, setActive] = useState(faq ? String(faq.active) : "true");
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();

  const saving = saveStatus === "loading";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const questionError = required("La pregunta es requerida.")(question);
    if (questionError) next.question = questionError;
    const answerError = required("La respuesta es requerida.")(answer);
    if (answerError) next.answer = answerError;
    setErrors(next);
    if (hasErrors(next)) return;

    const input = {
      question: question.trim(),
      answer: answer.trim(),
      active: active === "true",
    };

    try {
      if (faq) {
        await dispatch(updateFaq({ id: faq.id, input })).unwrap();
        toast.success("Pregunta actualizada con éxito");
      } else {
        await dispatch(createFaq(input)).unwrap();
        toast.success("Pregunta creada con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormTextarea
        id="faq-question"
        label="Pregunta"
        required
        value={question}
        onChange={(event) => {
          setQuestion(event.target.value);
          clearError("question");
        }}
        placeholder="p. ej. ¿Cómo reservo un tour?"
        rows={2}
        error={errors.question}
      />

      <FormTextarea
        id="faq-answer"
        label="Respuesta"
        required
        value={answer}
        onChange={(event) => {
          setAnswer(event.target.value);
          clearError("answer");
        }}
        placeholder="Respuesta que verá el cliente…"
        rows={4}
        error={errors.answer}
      />

      <FormSelect
        id="faq-active"
        label="Estado"
        value={active}
        onValueChange={setActive}
        options={[
          { value: "true", label: "Activo" },
          { value: "false", label: "Inactivo" },
        ]}
      />

      <FormError message={saveError} />

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
