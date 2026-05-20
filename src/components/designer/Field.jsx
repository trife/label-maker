import { useRef, useEffect, useState } from 'react'
import QRCode from 'qrcode'

function getCoreValue(field, previewRow) {
  if (field.column && previewRow) return previewRow[field.column] ?? ''
  return field.staticValue || ''
}

function getDisplayValue(field, previewRow) {
  const core = getCoreValue(field, previewRow)
  return `${field.prefix || ''}${core}${field.suffix || ''}`
}

export default function Field({
  field,
  isSelected,
  canvasW,
  canvasH,
  onSelect,
  onUpdate,
  snapToGrid,
  clamp,
  previewRow,
  readOnly,
}) {
  const elRef = useRef()
  const dragState = useRef(null)
  const resizeState = useRef(null)
  const [qrDataUrl, setQrDataUrl] = useState('')

  const displayValue = getDisplayValue(field, previewRow)
  const isLocked = field.locked || false
  const isDraggable = !readOnly && !isLocked

  useEffect(() => {
    if (field.type !== 'qr') return
    let cancelled = false
    QRCode.toDataURL(displayValue || ' ', {
      errorCorrectionLevel: field.errorCorrection || 'M',
      margin: 1,
      width: 256,
    })
      .then((url) => { if (!cancelled) setQrDataUrl(url) })
      .catch(() => { if (!cancelled) setQrDataUrl('') })
    return () => { cancelled = true }
  }, [displayValue, field.errorCorrection, field.type])

  function handleDragStart(e) {
    if (!isDraggable) return
    e.stopPropagation()
    onSelect()
    dragState.current = { startX: e.clientX, startY: e.clientY, origX: field.x, origY: field.y }

    function onMove(ev) {
      const dx = ev.clientX - dragState.current.startX
      const dy = ev.clientY - dragState.current.startY
      const newX = clamp(snapToGrid(dragState.current.origX + dx), 0, canvasW - field.width)
      const newY = clamp(snapToGrid(dragState.current.origY + dy), 0, canvasH - field.height)
      onUpdate({ x: newX, y: newY })
    }
    function onUp() {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  function handleResizeStart(e, handle) {
    if (!isDraggable) return
    e.stopPropagation()
    e.preventDefault()
    resizeState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: field.x,
      origY: field.y,
      origW: field.width,
      origH: field.height,
      handle,
    }

    function onMove(ev) {
      const s = resizeState.current
      const dx = ev.clientX - s.startX
      const dy = ev.clientY - s.startY
      let { origX: x, origY: y, origW: w, origH: h } = s

      if (s.handle.includes('e')) w = Math.max(20, snapToGrid(w + dx))
      if (s.handle.includes('s')) h = Math.max(20, snapToGrid(h + dy))
      if (s.handle.includes('w')) {
        const newW = Math.max(20, snapToGrid(w - dx))
        x = clamp(x + (w - newW), 0, canvasW - 20)
        w = newW
      }
      if (s.handle.includes('n')) {
        const newH = Math.max(20, snapToGrid(h - dy))
        y = clamp(y + (h - newH), 0, canvasH - 20)
        h = newH
      }

      // Force square for QR fields
      if (field.type === 'qr') {
        const movesW = s.handle.includes('e') || s.handle.includes('w')
        const movesH = s.handle.includes('n') || s.handle.includes('s')
        let size
        if (movesW && movesH) {
          size = Math.abs(w - s.origW) >= Math.abs(h - s.origH) ? w : h
        } else if (movesW) {
          size = w
        } else {
          size = h
        }
        size = Math.max(20, size)
        if (s.handle.includes('n')) y = s.origY + (s.origH - size)
        if (s.handle.includes('w')) x = s.origX + (s.origW - size)
        w = size
        h = size
      }

      w = Math.min(w, canvasW - x)
      h = Math.min(h, canvasH - y)
      // Re-enforce square after boundary clamp
      if (field.type === 'qr') { w = Math.min(w, h); h = w }
      onUpdate({ x, y, width: w, height: h })
    }
    function onUp() {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const handles = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']
  const cursors = { n: 'n-resize', ne: 'ne-resize', e: 'e-resize', se: 'se-resize', s: 's-resize', sw: 'sw-resize', w: 'w-resize', nw: 'nw-resize' }

  return (
    <div
      ref={elRef}
      className={`canvas-field ${isSelected ? 'selected' : ''} ${field.type} ${isLocked ? 'locked' : ''}`}
      style={{
        left: field.x,
        top: field.y,
        width: field.width,
        height: field.height,
        cursor: readOnly ? 'default' : isLocked ? 'default' : 'move',
        fontSize: field.type === 'text' ? `${((field.fontSize || 12) * 96) / 72}px` : undefined,
        fontWeight: field.fontWeight || 'normal',
        fontStyle: field.fontStyle || 'normal',
        textAlign: field.textAlign || 'left',
        color: field.color || '#000000',
        userSelect: 'none',
        overflow: 'hidden',
      }}
      onPointerDown={handleDragStart}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
    >
      {field.type === 'text' ? (
        <span
          className="field-text"
          style={{ whiteSpace: field.noWrap ? 'nowrap' : 'pre-wrap' }}
        >
          {displayValue || ' '}
        </span>
      ) : (
        qrDataUrl
          ? <img src={qrDataUrl} alt="QR" style={{ width: '100%', height: '100%', display: 'block' }} />
          : <div className="qr-placeholder">QR</div>
      )}

      {isLocked && (
        <div className="lock-indicator" title="Locked">
          <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
            <path d="M11 7V5a3 3 0 0 0-6 0v2H4v7h8V7h-1zm-4-2a1 1 0 0 1 2 0v2H7V5zm1 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/>
          </svg>
        </div>
      )}

      {isSelected && !readOnly && !isLocked && handles.map((h) => (
        <div
          key={h}
          className={`resize-handle handle-${h}`}
          style={{ cursor: cursors[h] }}
          onPointerDown={(e) => handleResizeStart(e, h)}
        />
      ))}
    </div>
  )
}
