import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Navigate } from "react-router";
import { ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/FormField";
import { Logo } from "@/components/Logo";
import { useAuth } from "../auth-context";
import { loginSchema, type LoginForm } from "../schemas";

function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Utilizador ou palavra-passe inválidos.";
    if (error.status === 0) return error.message;
  }
  return "Ocorreu um erro inesperado. Tente novamente.";
}

export function LoginPage() {
  const { session, login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const mutation = useMutation({ mutationFn: login });

  if (session) {
    return (
      <Navigate
        to={session.mustChangePassword ? "/change-password" : "/"}
        replace
      />
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-[420px]">
        <CardHeader className="items-center text-center">
          <Logo />
          <CardTitle className="pt-2 text-2xl">Entrar no SGT-TI</CardTitle>
          <CardDescription>
            Sistema de Gestão de Tickets de Apoio Informático
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((values) => mutation.mutate(values))}
            noValidate
            className="space-y-5"
          >
            <FormField
              id="username"
              label="Utilizador"
              error={errors.username?.message}
            >
              <Input
                id="username"
                autoComplete="username"
                autoFocus
                placeholder="ex.: ana.macuacua"
                {...register("username")}
              />
            </FormField>

            <FormField
              id="password"
              label="Palavra-passe"
              error={errors.password?.message}
            >
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register("password")}
              />
            </FormField>

            {mutation.isError && (
              <p
                className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                {loginErrorMessage(mutation.error)}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "A entrar…" : "Entrar"}
            </Button>

            <p className="text-center text-sm text-slate-500">
              Sem acesso? Peça ao administrador para criar ou redefinir a sua
              conta.
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
