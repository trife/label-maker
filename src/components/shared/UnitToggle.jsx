export default function UnitToggle({ unit, onChange }) {
  return (
    <div className="unit-toggle">
      <button
        className={unit === 'in' ? 'active' : ''}
        onClick={() => onChange('in')}
      >
        in
      </button>
      <button
        className={unit === 'mm' ? 'active' : ''}
        onClick={() => onChange('mm')}
      >
        mm
      </button>
    </div>
  )
}
