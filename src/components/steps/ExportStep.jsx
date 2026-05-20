import { useState } from 'react'
import Canvas from '../designer/Canvas.jsx'
import { generatePDF } from '../../utils/pdfGenerator.js'

export default function ExportStep({ labelSize, fields, csvData, onBack }) {
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const previewRows = csvData.rows.slice(0, 3)

  async function handleExport() {
    setGenerating(true)
    setError('')
    try {
      await generatePDF(labelSize, fields, csvData.rows)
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
        {csvData.rows.length} label{csvData.rows.length !== 1 ? 's' : ''} will be generated — one per page.
        Preview shows first {Math.min(previewRows.length, 3)}.
      </p>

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
