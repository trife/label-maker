import { useState, useEffect, useRef } from 'react'
import { LABEL_PRESETS, formatUnit, toInches } from '../../utils/presets.js'
import UnitToggle from '../shared/UnitToggle.jsx'
import { loadTemplate } from '../../utils/templateIO.js'

export default function LabelSetup({ labelSize, setLabelSize, onLoadTemplate, onNext, onBack }) {
  const [unit, setUnit] = useState(labelSize.unit || 'in')
  const [preset, setPreset] = useState('Custom')
  const [widthVal, setWidthVal] = useState(formatUnit(labelSize.width, unit))
  const [heightVal, setHeightVal] = useState(formatUnit(labelSize.height, unit))
  const [error, setError] = useState('')
  const [templateError, setTemplateError] = useState('')
  const templateInputRef = useRef()

  useEffect(() => {
    setWidthVal(formatUnit(labelSize.width, unit))
    setHeightVal(formatUnit(labelSize.height, unit))
  }, [unit])

  function handlePresetChange(e) {
    const name = e.target.value
    setPreset(name)
    const found = LABEL_PRESETS.find((p) => p.name === name)
    if (found && found.width !== null) {
      setWidthVal(formatUnit(found.width, unit))
      setHeightVal(formatUnit(found.height, unit))
      setLabelSize({ width: found.width, height: found.height, unit })
      setError('')
    }
  }

  function handleUnitChange(newUnit) {
    setUnit(newUnit)
    setLabelSize((prev) => ({ ...prev, unit: newUnit }))
  }

  function handleDimensionChange(axis, raw) {
    if (axis === 'width') setWidthVal(raw)
    else setHeightVal(raw)
    setPreset('Custom')

    const num = parseFloat(raw)
    if (isNaN(num) || num <= 0) return
    const inches = toInches(num, unit)
    setLabelSize((prev) => ({ ...prev, [axis]: inches, unit }))
    setError('')
  }

  function validate() {
    const wIn = toInches(parseFloat(widthVal), unit)
    const hIn = toInches(parseFloat(heightVal), unit)
    if (isNaN(wIn) || isNaN(hIn) || wIn < 0.25 || hIn < 0.25) {
      setError('Width and height must each be at least 0.25 in (6.35 mm).')
      return false
    }
    return true
  }

  function handleNext() {
    if (validate()) onNext()
  }

  async function handleTemplateFile(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setTemplateError('')
    try {
      const tpl = await loadTemplate(file)
      onLoadTemplate(tpl)
      // Sync local unit/dimension display with loaded label size
      const loaded = tpl.labelSize
      setUnit(loaded.unit || 'in')
      setWidthVal(formatUnit(loaded.width, loaded.unit || 'in'))
      setHeightVal(formatUnit(loaded.height, loaded.unit || 'in'))
      setPreset('Custom')
    } catch (e) {
      setTemplateError(e.message)
    }
  }

  return (
    <div className="step-panel">
      <h2>Label Options</h2>
      <p className="step-desc">Choose a label preset or enter custom dimensions. Avery 5960 is the standard 30-label-per-sheet format. You can also load a saved template.</p>

      <section className="options-section">
        <h3 className="options-section-title">Template</h3>
        <p className="step-desc" style={{ marginBottom: 10 }}>
          Load a previously saved template to restore label size and fields. You can save a template from the Design step.
        </p>
        <div className="template-actions">
          <button
            className="btn-secondary"
            onClick={() => templateInputRef.current.click()}
          >
            Load Template
          </button>
          <input
            ref={templateInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={handleTemplateFile}
          />
        </div>
        {templateError && <p className="error-msg">{templateError}</p>}
      </section>

      <section className="options-section">
        <h3 className="options-section-title">Label Size</h3>

        <div className="form-row">
          <label>Preset</label>
          <select value={preset} onChange={handlePresetChange}>
            {LABEL_PRESETS.map((p) => (
              <option key={p.name} value={p.name}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label>Units</label>
          <UnitToggle unit={unit} onChange={handleUnitChange} />
        </div>

        <div className="form-row dim-row">
          <label>Width</label>
          <input
            type="number"
            min="0"
            step={unit === 'mm' ? '1' : '0.125'}
            value={widthVal}
            onChange={(e) => handleDimensionChange('width', e.target.value)}
          />
          <span className="unit-label">{unit}</span>
          <label style={{ marginLeft: '1.5rem' }}>Height</label>
          <input
            type="number"
            min="0"
            step={unit === 'mm' ? '1' : '0.125'}
            value={heightVal}
            onChange={(e) => handleDimensionChange('height', e.target.value)}
          />
          <span className="unit-label">{unit}</span>
        </div>

        <div className="size-preview">
          <div
            className="size-preview-box"
            style={{
              width: `${Math.min(labelSize.width * 40, 320)}px`,
              height: `${Math.min(labelSize.height * 40, 240)}px`,
            }}
          >
            <span>
              {formatUnit(labelSize.width, unit)} × {formatUnit(labelSize.height, unit)} {unit}
            </span>
          </div>
        </div>

        {error && <p className="error-msg">{error}</p>}
      </section>

      <div className="step-actions">
        {onBack && <button className="btn-secondary" onClick={onBack}>Back</button>}
        <button className="btn-primary" onClick={handleNext}>Next: Design Labels</button>
      </div>
    </div>
  )
}
