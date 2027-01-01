/* eslint-disable react/prop-types */
function ScreenTabs({ label, screens, active, onPick }) {
  return (
    <div className='screen-tabs' role='group' aria-label={label}>
      {screens.map((s, i) => (
        <button key={s.name} type='button' aria-pressed={i === active} onClick={() => onPick(i)}>{s.name}</button>
      ))}
    </div>
  );
}

export default ScreenTabs;
