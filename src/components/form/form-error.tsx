type FormErrorProps = {
  /** Mensaje de error general (p. ej. fallo al guardar). */
  message?: string | null;
};

/** Error general del formulario con estilo consistente. */
export function FormError({ message }: FormErrorProps) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}
