import { Link, NavLink, Outlet } from "react-router";
import { cn } from "@/lib/utils";
import { useAuth } from "@/modules/auth/auth-context";
import { menuByRole, roleLabels } from "@/modules/auth/roles";
import { Logo } from "./Logo";

export function AppLayout() {
  const { session, logout } = useAuth();
  if (!session) return null;

  const initials = session.name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col gap-6 bg-slate-900 px-4 py-6">
        <Logo light />

        <nav className="flex flex-col gap-1">
          {menuByRole[session.role].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium",
                  isActive
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-white">{session.name}</p>
              <p className="text-xs text-slate-400">{roleLabels[session.role]}</p>
            </div>
          </div>
          <Link to="/change-password" className="text-xs text-slate-400 hover:text-white">
            Alterar palavra-passe
          </Link>
          <button
            type="button"
            onClick={logout}
            className="text-left text-xs text-slate-400 hover:text-white"
          >
            Terminar sessão
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
}