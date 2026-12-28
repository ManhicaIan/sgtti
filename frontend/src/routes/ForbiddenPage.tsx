import { PageHeader } from "@/components/PageHeader";

export function ForbiddenPage() {
  return (
    <>
      <PageHeader title="Sem permissão" />
      <div className="p-8 text-sm text-slate-600">
        O seu perfil não tem acesso a esta página.
      </div>
    </>
  );
}