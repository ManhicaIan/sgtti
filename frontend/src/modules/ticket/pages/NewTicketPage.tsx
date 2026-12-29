import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/FormField";
import { NativeSelect } from "@/components/NativeSelect";
import { PageHeader } from "@/components/PageHeader";
import {
  CATEGORIES_KEY,
  createTicket,
  listCategories,
  MY_TICKETS_KEY,
} from "../api";
import { ticketErrorMessage } from "../errors";
import { urgencyLabels } from "../labels";
import {
  newTicketSchema,
  URGENCY_VALUES,
  type NewTicketForm,
} from "../schemas";
import { useNavigate } from "react-router";

const tips = [
  [
    "Seja específico",
    "Diga o que está a falhar e em que equipamento ou programa.",
  ],
  [
    "Escolha a urgência com critério",
    "«Crítica» é para serviços parados que afectam várias pessoas.",
  ],
  [
    "Indique mensagens de erro",
    "Se aparecer um aviso no ecrã, copie o texto para a descrição. Ajuda o técnico a perceber mais depressa.",
  ],
];

export function NewTicketPage() {
  const queryClient = useQueryClient();

  const navigate = useNavigate();

  const categoriesQuery = useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: listCategories,
    staleTime: 5 * 60 * 1000,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewTicketForm>({
    resolver: zodResolver(newTicketSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      urgency: "MEDIUM",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: NewTicketForm) =>
      createTicket({
        title: values.title,
        description: values.description,
        categoryId: Number(values.categoryId),
        urgency: values.urgency,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: MY_TICKETS_KEY }),
  });

  function startAnother() {
    mutation.reset();
    reset();
  }

  return (
    <>
      <PageHeader
        title="Novo ticket"
        subtitle="Descreva o problema para que um técnico o assuma."
      />

      <div className="p-8">
        {mutation.isSuccess ? (
          <div className="max-w-[560px] space-y-4 rounded-xl border border-slate-200 bg-white p-7">
            <h2 className="text-xl font-bold text-slate-900">
              Ticket {mutation.data.code} criado
            </h2>
            <p className="text-sm text-slate-600">
              O pedido já está na fila. Um técnico vai assumi-lo e será avisado
              quando houver novidades.
            </p>
            <div className="flex gap-3">
              <Button onClick={() => navigate(`/tickets/${mutation.data.id}`)}>
                Ver ticket
              </Button>
              <Button variant="outline" onClick={startAnother}>
                Abrir outro ticket
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <form
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
              noValidate
              className="w-full max-w-[720px] space-y-5 rounded-xl border border-slate-200 bg-white p-7"
            >
              <FormField
                id="title"
                label="Título"
                error={errors.title?.message}
              >
                <Input
                  id="title"
                  autoFocus
                  placeholder="Resuma o problema numa frase"
                  {...register("title")}
                />
              </FormField>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  id="categoryId"
                  label="Categoria"
                  error={errors.categoryId?.message}
                  hint={
                    categoriesQuery.isError
                      ? undefined
                      : "Escolha o tipo de problema."
                  }
                >
                  <NativeSelect
                    id="categoryId"
                    className="w-full"
                    disabled={categoriesQuery.isPending}
                    {...register("categoryId")}
                  >
                    <option value="">
                      {categoriesQuery.isPending
                        ? "A carregar…"
                        : "Seleccione a categoria"}
                    </option>
                    {categoriesQuery.data?.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </NativeSelect>
                  {categoriesQuery.isError && (
                    <p className="text-sm text-red-600" role="alert">
                      Não foi possível carregar as categorias.{" "}
                      <button
                        type="button"
                        className="font-medium underline"
                        onClick={() => categoriesQuery.refetch()}
                      >
                        Tentar de novo
                      </button>
                    </p>
                  )}
                </FormField>

                <fieldset className="space-y-1.5">
                  <legend className="text-sm leading-none font-medium">
                    Urgência
                  </legend>
                  <div className="flex flex-wrap gap-2 pt-1.5">
                    {URGENCY_VALUES.map((value) => (
                      <label key={value} className="cursor-pointer">
                        <input
                          type="radio"
                          value={value}
                          className="peer sr-only"
                          {...register("urgency")}
                        />
                        <span className="block rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-900 peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600/40">
                          {urgencyLabels[value]}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <FormField
                id="description"
                label="Descrição"
                error={errors.description?.message}
              >
                <Textarea
                  id="description"
                  rows={6}
                  placeholder="Descreva o que aconteceu, onde e desde quando. Se houver mensagem de erro, copie-a aqui."
                  {...register("description")}
                />
              </FormField>

              {mutation.isError && (
                <p
                  className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
                  role="alert"
                >
                  {ticketErrorMessage(mutation.error)}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => reset()}>
                  Limpar
                </Button>
                <Button
                  type="submit"
                  disabled={mutation.isPending || categoriesQuery.isPending}
                >
                  {mutation.isPending ? "A criar…" : "Criar ticket"}
                </Button>
              </div>
            </form>

            <aside className="w-full max-w-[360px] space-y-4 rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">
                Para um atendimento mais rápido
              </h2>
              {tips.map(([title, text]) => (
                <div key={title}>
                  <p className="text-sm font-semibold text-slate-900">
                    {title}
                  </p>
                  <p className="text-[13px] leading-relaxed text-slate-500">
                    {text}
                  </p>
                </div>
              ))}
              <p className="rounded-md bg-blue-50 px-3.5 py-3 text-[13px] leading-relaxed text-blue-800">
                Depois de criar, recebe o número do ticket e é avisado de cada
                novidade.
              </p>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
