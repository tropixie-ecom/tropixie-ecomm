export default function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-7 text-center relative">
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#26331F]">
        {title}
      </h2>
      <div className="w-16 h-1.5 bg-gradient-to-r from-[#A9B89E] via-[#6E8260] to-[#4F6043] mx-auto mt-2.5 rounded-full" />
      {subtitle ? (
        <p className="text-sm sm:text-base font-medium text-[#4D5D43] mt-2">{subtitle}</p>
      ) : null}
      {action ? (
        <div className="mt-3 sm:mt-0 sm:absolute sm:right-0 sm:top-0.5">{action}</div>
      ) : null}
    </div>
  );
}
