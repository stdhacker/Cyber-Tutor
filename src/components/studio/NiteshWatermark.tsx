export function NiteshWatermark() {
  const tiles = Array.from({ length: 12 }, (_, idx) => idx);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      <div className="grid h-full w-full -rotate-18 scale-110 grid-cols-3 gap-12 opacity-[0.032]">
        {tiles.map((idx) => (
          <div
            key={idx}
            className="flex flex-col items-center justify-center font-mono text-sm font-semibold tracking-widest uppercase text-slate-400"
          >
            <span>NITESH</span>
            <span className="text-[11px] font-normal tracking-wider">@n1tesh_0x</span>
          </div>
        ))}
      </div>
    </div>
  );
}
