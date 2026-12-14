export default function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-6 text-center relative">
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141628]">
        {title}
      </h2>
      <div className="w-12 h-0.5 bg-[#FBBB33] mx-auto mt-2 rounded-full" />
      {subtitle ? (
        <p className="text-xs text-zinc-500 mt-1.5">{subtitle}</p>
      ) : null}
      {action ? (
        <div className="mt-2 sm:mt-0 sm:absolute sm:right-0 sm:top-1">{action}</div>
      ) : null}
    </div>
  );
}
