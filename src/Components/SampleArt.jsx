/* eslint-disable react/prop-types */
// Simple drawings for the sample sites. They take their colours from the look (--fg, --ac).
function Flower({ x, y, r, dark }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})`}>
      {[0, 45, 90, 135].map((a) => <ellipse key={a} rx='13' ry='6' fill={dark ? '#E2571A' : '#F5A300'} transform={`rotate(${a})`} />)}
      <circle r='4.5' fill={dark ? '#B53C0C' : '#D97E00'} />
    </g>
  );
}

function Swag({ depth, count, top }) {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return <Flower key={i} x={10 + 220 * t} y={top + 4 * depth * t * (1 - t)} r={i * 20} dark={i % 2} />;
  });
}

const ART = {
  shop: (
    <>
      <path d='M10 20 Q120 120 230 20 M10 20 Q120 230 230 20' fill='none' stroke='#2F6B3C' strokeWidth='3' />
      <Swag depth={50} count={13} top={20} />
      <Swag depth={105} count={17} top={20} />
      <circle cx='120' cy='142' r='17' fill='var(--ac)' /><circle cx='120' cy='142' r='7' fill='var(--bg)' />
    </>
  ),
  food: (
    <>
      <circle cx='120' cy='100' r='94' fill='#C9CDD0' /><circle cx='120' cy='100' r='84' fill='#E9ECEE' />
      <ellipse cx='108' cy='126' rx='40' ry='28' fill='#FFFDF6' />
      <circle cx='166' cy='130' r='30' fill='#D9994A' /><circle cx='166' cy='130' r='30' fill='none' stroke='#B87832' strokeWidth='2' strokeDasharray='5 9' />
      {[[64, 92, '#E0A100'], [88, 50, '#B5361C'], [136, 42, '#3F7A35'], [176, 72, '#F6F1E1']].map(([x, y, c]) => (
        <g key={c}><circle cx={x} cy={y} r='23' fill='#AEB4B8' /><circle cx={x} cy={y} r='18' fill={c} /></g>
      ))}
      <path d='M104 116 q8 -10 14 0 t14 2' fill='none' stroke='#3F7A35' strokeWidth='4' strokeLinecap='round' />
    </>
  ),
  clinic: (
    <>
      <path d='M90 10h60a10 10 0 0 1 10 10v40h40a10 10 0 0 1 10 10v60a10 10 0 0 1 -10 10h-40v40a10 10 0 0 1 -10 10h-60a10 10 0 0 1 -10 -10v-40h-40a10 10 0 0 1 -10 -10v-60a10 10 0 0 1 10 -10h40v-40a10 10 0 0 1 10 -10z' fill='var(--ac)' />
      <path className='pulse' d='M0 104h74l12 -30l20 62l18 -84l16 66l10 -14h90' fill='none' stroke='var(--bg)' strokeWidth='7' strokeLinejoin='round' strokeLinecap='round' pathLength='1' />
    </>
  ),
  factory: (
    <>
      <rect x='178' y='30' width='22' height='90' fill='var(--fg)' />
      <circle cx='190' cy='18' r='10' fill='var(--fg)' opacity='.5' /><circle cx='206' cy='8' r='14' fill='var(--fg)' opacity='.3' />
      <path d='M10 190V100l50 -36v36l50 -36v36l50 -36v36h70v90z' fill='var(--ac)' />
      {[24, 62, 100, 138, 176].map((x) => <rect key={x} x={x} y='118' width='26' height='22' fill='var(--bg)' />)}
      <rect x='96' y='152' width='48' height='38' fill='var(--fg)' /><path d='M0 190h240' stroke='var(--fg)' strokeWidth='6' />
    </>
  ),
  travel: (
    <>
      <circle cx='172' cy='54' r='32' fill='var(--ac)' />
      <path d='M0 130l56 -72 44 54 38 -40 102 104v24H0z' fill='var(--fg)' opacity='.35' />
      <path d='M0 200v-44l70 -50 62 46 46 -28 62 48v28z' fill='var(--fg)' />
      <path d='M118 200q-44 -16 4 -28t-6 -26' fill='none' stroke='var(--bg)' strokeWidth='9' strokeLinecap='round' />
    </>
  ),
};

function SampleArt({ kind }) {
  return <svg viewBox='0 0 240 200' className='site-art' aria-hidden='true'>{ART[kind]}</svg>;
}

export default SampleArt;
