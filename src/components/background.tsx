export function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="bg-grid absolute inset-0" />
      <div className="orb orb-emerald" />
      <div className="orb orb-teal" />
      <div className="orb orb-deep" />
      <div className="bg-noise absolute inset-0 opacity-[0.035]" />
    </div>
  );
}
