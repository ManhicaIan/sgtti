interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white px-8 py-5">
      <h1 className="text-[22px] font-bold text-slate-900">{title}</h1>
      {subtitle && <p className="text-[13px] text-slate-500">{subtitle}</p>}
    </header>
  );
}