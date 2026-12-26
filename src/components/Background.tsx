// Each wave repeats every half of its width, so sliding it by half loops without a jump.
const WAVES = [
  "M0 150 Q150 30 300 150 T600 150 T900 150 T1200 150 T1500 150 T1800 150 T2100 150 T2400 150",
  "M0 150 Q100 80 200 150 T400 150 T600 150 T800 150 T1000 150 T1200 150 T1400 150 T1600 150 T1800 150 T2000 150 T2200 150 T2400 150",
  "M0 150 Q300 -30 600 150 T1200 150 T1800 150 T2400 150",
];

/** Decorative waves and soft glows behind every page. The motion is all CSS. */
export default function Background() {
  return (
    <div className="background" aria-hidden="true">
      <div className="glow glow-one" />
      <div className="glow glow-two" />
      {WAVES.map((path) => (
        <svg key={path} className="wave" viewBox="0 0 2400 300" preserveAspectRatio="none">
          <path d={path} />
        </svg>
      ))}
    </div>
  );
}
