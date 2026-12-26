export default function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-6 text-center relative">
      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#392063]">
        {title}
      </h2>
      <div className="w-12 h-1 bg-gradient-to-r from-[#FAE51E] via-[#F79535] to-[#A8358F] mx-auto mt-2 rounded-full" />
      {subtitle ? (
        <p className="text-xs sm:text-sm text-[#5e5266] mt-1.5">{subtitle}</p>
      ) : null}
      {action ? (
        <div className="mt-2.5 sm:mt-0 sm:absolute sm:right-0 sm:top-0.5">{action}</div>
      ) : null}
    </div>
  );
}
