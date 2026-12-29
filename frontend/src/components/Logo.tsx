export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-base font-bold text-white">
        T
      </div>
      <span className={light ? "text-xl font-bold text-white" : "text-xl font-bold text-slate-900"}>
        SGT-TI
      </span>
    </div>
  );
}