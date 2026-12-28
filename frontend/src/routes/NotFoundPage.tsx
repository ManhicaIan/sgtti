import { Link } from "react-router";
import { PageHeader } from "@/components/PageHeader";

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Página não encontrada" />
      <div className="p-8 text-sm text-slate-600">
        A página que procura não existe.{" "}
        <Link to="/" className="font-medium text-blue-600 hover:underline">
          Voltar ao início
        </Link>
      </div>
    </>
  );
}