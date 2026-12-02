import { useState } from 'react'
import Canvas from '../designer/Canvas.jsx'
import { generatePDF } from '../../utils/pdfGenerator.js'

export default function ExportStep({ labelSize, fields, csvData, onBack }) {
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [labelsPerRow, setLabelsPerRow] = useState(3)

  const previewRows = csvData.rows.slice(0, 3)

  async function handleExport() {
    setGenerating(true)
    setError('')
    try {
      await generatePDF(labelSize, fields, csvData.rows, labelsPerRow)
    } catch (e) {
      setError(e.message || 'PDF generation failed.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="step-panel">
      <h2>Export PDF</h2>
      <p className="step-desc">
        {csvData.rows.length} labels will be arranged on Avery 5960 sheets (US Letter, up to 10 rows per sheet).
        Preview shows the first {Math.min(previewRows.length, 3)} label designs.
      </p>

      <section className="options-section">
        <h3 className="options-section-title">Avery 5960 Sheet Layout</h3>
        <div className="form-row">
          <label htmlFor="labels-per-row">Labels per row</label>
          <select id="labels-per-row" value={labelsPerRow} onChange={(e) => setLabelsPerRow(Number(e.target.value))}>
            <option value={1}>1 label per row</option>
            <option value={2}>2 labels per row</option>
            <option value={3}>3 labels per row (standard)</option>
          </select>
        </div>
        <p className="step-desc">Labels fill from left to right, then top to bottom. Unused columns remain blank. For accurate alignment, print at 100% / Actual Size.</p>
      </section>

      <div className="export-previews">
        {previewRows.map((row, i) => (
          <div key={i} className="export-preview-item">
            <div className="export-preview-label">Row {i + 1}</div>
            <div className="export-preview-canvas">
              <Canvas
                labelSize={labelSize}
                fields={fields}
                selectedFieldId={null}
                onSelectField={() => {}}
                onUpdateField={() => {}}
                gridEnabled={false}
                previewRow={row}
                readOnly
              />
            </div>
          </div>
        ))}
      </div>

      {error && <p className="error-msg">{error}</p>}

      <div className="step-actions">
        <button className="btn-secondary" onClick={onBack}>Back</button>
        <button
          className="btn-primary"
          onClick={handleExport}
          disabled={generating || fields.length === 0}
        >
          {generating ? 'Generating…' : `Download PDF (${csvData.rows.length} labels)`}
        </button>
      </div>
    </div>
  )
}
