import { useRef } from 'react'
import { inToPx } from '../../utils/presets.js'
import Field from './Field.jsx'

const GRID_STEP = inToPx(0.125)

export default function Canvas({
  labelSize,
  fields,
  selectedFieldId,
  onSelectField,
  onUpdateField,
  gridEnabled,
  previewRow,
  readOnly = false,
  placingFieldType = null,
  onPlaceField,
}) {
  const canvasW = inToPx(labelSize.width)
  const canvasH = inToPx(labelSize.height)
  const canvasRef = useRef()

  function snapToGrid(val) {
    if (!gridEnabled) return val
    return Math.round(val / GRID_STEP) * GRID_STEP
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val))
  }

  function handleCanvasClick(e) {
    if (placingFieldType && onPlaceField) {
      const rect = canvasRef.current.getBoundingClientRect()
      const x = snapToGrid(clamp(e.clientX - rect.left, 0, canvasW))
      const y = snapToGrid(clamp(e.clientY - rect.top, 0, canvasH))
      onPlaceField(placingFieldType, x, y)
      return
    }
    if (e.target === canvasRef.current) {
      onSelectField(null)
    }
  }

  return (
    <div className="canvas-wrapper">
      <div
        ref={canvasRef}
        className={`label-canvas ${placingFieldType ? 'placing' : ''}`}
        style={{ width: canvasW, height: canvasH }}
        onClick={handleCanvasClick}
      >
        {gridEnabled && (
          <svg
            className="grid-overlay"
            width={canvasW}
            height={canvasH}
            style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
          >
            <defs>
              <pattern id="grid" width={GRID_STEP} height={GRID_STEP} patternUnits="userSpaceOnUse">
                <path
                  d={`M ${GRID_STEP} 0 L 0 0 0 ${GRID_STEP}`}
                  fill="none"
                  stroke="#c0c8d4"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        )}

        {fields.map((field) => (
          <Field
            key={field.id}
            field={field}
            isSelected={field.id === selectedFieldId}
            canvasW={canvasW}
            canvasH={canvasH}
            onSelect={() => !readOnly && !placingFieldType && onSelectField(field.id)}
            onUpdate={(changes) => !readOnly && onUpdateField(field.id, changes)}
            snapToGrid={snapToGrid}
            clamp={clamp}
            previewRow={previewRow}
            readOnly={readOnly || !!placingFieldType}
          />
        ))}
      </div>
    </div>
  )
}
