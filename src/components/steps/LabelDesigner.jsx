import { useEffect } from 'react'
import Canvas from '../designer/Canvas.jsx'
import FieldToolbar from '../designer/FieldToolbar.jsx'
import PropertiesPanel from '../designer/PropertiesPanel.jsx'
import { inToPx } from '../../utils/presets.js'
import { saveTemplate } from '../../utils/templateIO.js'

const GRID_STEP = inToPx(0.125)

export default function LabelDesigner({
  labelSize,
  fields,
  selectedFieldId,
  setSelectedFieldId,
  selectedField,
  csvData,
  gridEnabled,
  setGridEnabled,
  previewRowIndex,
  setPreviewRowIndex,
  placingFieldType,
  startPlacingText,
  startPlacingQr,
  cancelPlacing,
  placeField,
  updateField,
  deleteField,
  onNext,
  onBack,
}) {
  const previewRow = csvData.rows[previewRowIndex] ?? csvData.rows[0] ?? null
  const unit = labelSize.unit || 'in'

  // Arrow key movement for selected field
  useEffect(() => {
    function handleKeyDown(e) {
      // Don't fire when user is typing in an input
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === 'Escape' && placingFieldType) {
        cancelPlacing()
        return
      }

      if (!selectedField || selectedField.locked) return

      const step = gridEnabled ? GRID_STEP : 1
      let dx = 0, dy = 0
      if (e.key === 'ArrowLeft')  dx = -step
      if (e.key === 'ArrowRight') dx =  step
      if (e.key === 'ArrowUp')    dy = -step
      if (e.key === 'ArrowDown')  dy =  step
      if (!dx && !dy) return

      e.preventDefault()
      const canvasW = inToPx(labelSize.width)
      const canvasH = inToPx(labelSize.height)
      updateField(selectedField.id, {
        x: Math.max(0, Math.min(canvasW - selectedField.width,  selectedField.x + dx)),
        y: Math.max(0, Math.min(canvasH - selectedField.height, selectedField.y + dy)),
      })
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedField, gridEnabled, placingFieldType, labelSize, cancelPlacing, updateField])

  return (
    <div className="designer-layout">
      <div className="designer-main">
        <FieldToolbar
          onAddText={startPlacingText}
          onAddQr={startPlacingQr}
          gridEnabled={gridEnabled}
          onToggleGrid={setGridEnabled}
          placingFieldType={placingFieldType}
          onCancelPlacing={cancelPlacing}
        />

        <div className="canvas-area">
          <Canvas
            labelSize={labelSize}
            fields={fields}
            selectedFieldId={selectedFieldId}
            onSelectField={setSelectedFieldId}
            onUpdateField={updateField}
            gridEnabled={gridEnabled}
            previewRow={previewRow}
            placingFieldType={placingFieldType}
            onPlaceField={placeField}
          />
        </div>

        {csvData.rows.length > 1 && (
          <div className="preview-row-control">
            <label>Preview row:</label>
            <input
              type="range"
              min="0"
              max={csvData.rows.length - 1}
              value={previewRowIndex}
              onChange={(e) => setPreviewRowIndex(parseInt(e.target.value))}
            />
            <span>{previewRowIndex + 1} / {csvData.rows.length}</span>
          </div>
        )}

        <div className="step-actions">
          <button className="btn-secondary" onClick={onBack}>Back</button>
          <button
            className="btn-secondary"
            onClick={() => saveTemplate(labelSize, fields)}
            disabled={fields.length === 0}
            title="Save label size and all fields to a JSON template file"
          >
            Save Template
          </button>
          <button
            className="btn-primary"
            onClick={onNext}
            disabled={fields.length === 0}
          >
            Next: Export PDF
          </button>
        </div>
      </div>

      <aside className="designer-sidebar">
        <PropertiesPanel
          field={selectedField}
          csvHeaders={csvData.headers}
          onUpdate={(changes) => selectedField && updateField(selectedField.id, changes)}
          onDelete={() => selectedField && deleteField(selectedField.id)}
          onDeselect={() => setSelectedFieldId(null)}
          labelSize={labelSize}
          unit={unit}
        />
      </aside>
    </div>
  )
}
