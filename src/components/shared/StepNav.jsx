const STEPS = ['Import CSV', 'Label Options', 'Design', 'Export']

export default function StepNav({ currentStep, onStep }) {
  return (
    <nav className="step-nav">
      {STEPS.map((label, i) => (
        <button
          key={i}
          className={`step-btn ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'done' : ''}`}
          onClick={() => i < currentStep && onStep(i)}
          disabled={i > currentStep}
        >
          <span className="step-num">{i < currentStep ? '✓' : i + 1}</span>
          <span className="step-label">{label}</span>
        </button>
      ))}
    </nav>
  )
}
