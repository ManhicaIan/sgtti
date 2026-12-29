import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/FormField";
import { Logo } from "@/components/Logo";
import { useAuth } from "../auth-context";
import { changePassword } from "../api";
import { changePasswordSchema, type ChangePasswordForm } from "../schemas";

type FieldError = { field: "currentPassword" | "newPassword"; message: string };

// The backend answers 400 with an English message; we turn it into a message on the right field
function mapFieldError(error: unknown): FieldError | null {
  if (error instanceof ApiError && error.status === 400) {
    if (error.message.includes("Current password")) {
      return {
        field: "currentPassword",
        message: "A palavra-passe actual está incorrecta.",
      };
    }
    if (error.message.includes("different")) {
      return {
        field: "newPassword",
        message: "A nova palavra-passe deve ser diferente da actual.",
      };
    }
  }
  return null;
}

export function ChangePasswordPage() {
  const { session, markPasswordChanged } = useAuth();
  const navigate = useNavigate();
  const forced = session?.mustChangePassword ?? false;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: ChangePasswordForm) =>
      changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: () => {
      markPasswordChanged();
      navigate("/", { replace: true });
    },
    onError: (error) => {
      const fieldError = mapFieldError(error);
      if (fieldError)
        setError(fieldError.field, { message: fieldError.message });
    },
  });

  const showGenericError = mutation.isError && !mapFieldError(mutation.error);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-[460px]">
        <CardHeader className="items-center text-center">
          <Logo />
          <CardTitle className="pt-2 text-2xl">
            {forced ? "Defina a sua palavra-passe" : "Alterar palavra-passe"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((values) => mutation.mutate(values))}
            noValidate
            className="space-y-5"
          >
            {forced && (
              <p className="rounded-md border border-blue-200 bg-blue-50 px-3.5 py-3 text-sm text-blue-800">
                Entrou com uma palavra-passe temporária. Por segurança, escolha
                uma nova antes de continuar.
              </p>
            )}

            <FormField
              id="currentPassword"
              label={
                forced
                  ? "Palavra-passe actual (temporária)"
                  : "Palavra-passe actual"
              }
              error={errors.currentPassword?.message}
            >
              <Input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                autoFocus
                {...register("currentPassword")}
              />
            </FormField>

            <FormField
              id="newPassword"
              label="Nova palavra-passe"
              error={errors.newPassword?.message}
              hint="Mínimo de 8 caracteres e diferente da palavra-passe actual."
            >
              <Input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                {...register("newPassword")}
              />
            </FormField>

            <FormField
              id="confirmPassword"
              label="Confirmar nova palavra-passe"
              error={errors.confirmPassword?.message}
            >
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...register("confirmPassword")}
              />
            </FormField>

            {showGenericError && (
              <p
                className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                Não foi possível alterar a palavra-passe. Tente novamente.
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={mutation.isPending}
            >
              {mutation.isPending
                ? "A guardar…"
                : forced
                  ? "Guardar e continuar"
                  : "Guardar"}
            </Button>

            {!forced && (
              <p className="text-center text-sm">
                <Link to="/" className="text-slate-500 hover:text-slate-900">
                  Cancelar
                </Link>
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
