export default function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-3.5 pb-2.5 border-b border-zinc-100">
      <div className="flex items-start gap-2.5 min-w-0">
        <span className="w-1 h-5 rounded-full bg-[#811F69] mt-0.5 shrink-0" />
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#141628] leading-tight truncate">
            {title}
          </h2>
          {subtitle ? (
            <p className="text-xs text-zinc-500 mt-0.5 truncate">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
