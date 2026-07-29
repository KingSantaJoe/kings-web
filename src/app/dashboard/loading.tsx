export default function DashboardLoading() {
  return (
    <div className="animate-pulse flex flex-col gap-4">
      <div className="h-10 w-48 bg-slate-200 dark:bg-white/10 rounded mb-4" />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10" />
        <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10" />
        <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10" />
        <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 md:hidden lg:block" />
      </div>
    </div>
  );
}
