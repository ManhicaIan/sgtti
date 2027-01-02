import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/modules/auth/auth-context";
import { roleLabels } from "@/modules/auth/roles";
import { Navigate } from "react-router";

export function HomePage() {
  const { session } = useAuth();
  if (!session) return null;
  if (session.role === "COLLABORATOR") {
    return <Navigate to="/tickets" replace />;
  }
  if (session.role === "TECHNICIAN") {
    return <Navigate to="/tickets/queue" replace />;
  }
  if (session.role === "IT_HEAD") {
    return <Navigate to="/tickets/queue" replace />;
  }

  return (
    <>
      <PageHeader title="Início" subtitle={roleLabels[session.role]} />
      <div className="p-8">
        <p className="text-slate-700">Olá, {session.name}.</p>
        <p className="mt-1 text-sm text-slate-500">
          Os tickets chegam nas próximas versões.
        </p>
      </div>
    </>
  );
}
