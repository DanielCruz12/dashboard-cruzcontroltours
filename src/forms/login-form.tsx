"use client";

import { useState } from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/form";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { login } from "@/services/auth-service";
import { saveSession } from "@/lib/session";
import { toErrorMessage } from "@/lib/api-client";

const LoginSchema = Yup.object().shape({
  email: Yup.string().email("Correo inválido").required("El correo es requerido"),
  password: Yup.string().required("La contraseña es requerida"),
});

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (values: { email: string; password: string }) => {
    setIsLoading(true);
    try {
      const { token, user } = await login(values.email, values.password);
      saveSession(token, user);
      router.push("/panel/clientes");
    } catch (error) {
      toast.error(toErrorMessage(error));
    }
    setIsLoading(false);
  };
  return (
    <Formik
      initialValues={{ email: "", password: "" }}
      validationSchema={LoginSchema}
      onSubmit={(values, { setSubmitting }) => {
        handleLogin(values);
        setSubmitting(false);
      }}
    >
      {({ errors, touched, isSubmitting }) => (
        <Form className="w-full max-w-md space-y-6 mx-auto px-4">
          <Field name="email">
            {({ field }: { field: { name: string; value: string; onChange: (event: React.ChangeEvent<HTMLInputElement>) => void; onBlur: (event: React.FocusEvent<HTMLInputElement>) => void } }) => (
              <TextInput
                id="email"
                label="Usuario"
                required
                type="email"
                placeholder="Nombre de usuario"
                error={
                  errors.email && touched.email ? errors.email : undefined
                }
                {...field}
              />
            )}
          </Field>

          <Field name="password">
            {({ field }: { field: { name: string; value: string; onChange: (event: React.ChangeEvent<HTMLInputElement>) => void; onBlur: (event: React.FocusEvent<HTMLInputElement>) => void } }) => (
              <TextInput
                id="password"
                label="Contraseña"
                required
                type={showPassword ? "text" : "password"}
                placeholder="Ingrese la contraseña"
                error={
                  errors.password && touched.password
                    ? errors.password
                    : undefined
                }
                endAdornment={
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="transition-colors hover:text-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOffIcon size={18} />
                    ) : (
                      <EyeIcon size={18} />
                    )}
                  </button>
                }
                {...field}
              />
            )}
          </Field>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={isSubmitting || isLoading}
          >
            {isLoading ? "Cargando..." : "Iniciar sesión"}
          </Button>
        </Form>
      )}
    </Formik>
  );
}
