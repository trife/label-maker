export default function FieldToolbar({
  onAddText,
  onAddQr,
  gridEnabled,
  onToggleGrid,
  placingFieldType,
  onCancelPlacing,
}) {
  return (
    <div className="field-toolbar-wrap">
      <div className="field-toolbar">
        <div className="toolbar-group">
          <span className="toolbar-label">Add Field</span>
          <button
            className={`btn-tool ${placingFieldType === 'text' ? 'placing-active' : ''}`}
            onClick={onAddText}
            title="Add text field — click canvas to place"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 2h12v2H9v10H7V4H2V2z"/>
            </svg>
            Text
          </button>
          <button
            className={`btn-tool ${placingFieldType === 'qr' ? 'placing-active' : ''}`}
            onClick={onAddQr}
            title="Add QR code field — click canvas to place"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M1 1h6v6H1V1zm1 1v4h4V2H2zm1 1h2v2H3V3zM9 1h6v6H9V1zm1 1v4h4V2h-4zm1 1h2v2h-2V3zM1 9h6v6H1V9zm1 1v4h4v-4H2zm1 1h2v2H3v-2zm6-1h2v2H9v-2zm2 0h2v2h-2v-2zm2 2h2v2h-2v-2zm-4 2h2v2H9v-2zm4 0h2v2h-2v-2z"/>
            </svg>
            QR Code
          </button>
        </div>

        <div className="toolbar-group">
          <label className="grid-toggle">
            <input
              type="checkbox"
              checked={gridEnabled}
              onChange={(e) => onToggleGrid(e.target.checked)}
            />
            Grid snap
          </label>
        </div>
      </div>

      {placingFieldType && (
        <div className="placement-banner">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" style={{ flexShrink: 0 }}>
            <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zM7 4h2v5H7V4zm0 6h2v2H7v-2z"/>
          </svg>
          Click on the canvas to place the {placingFieldType === 'qr' ? 'QR code' : 'text'} field
          <button className="btn-cancel-place" onClick={onCancelPlacing}>Cancel (Esc)</button>
        </div>
      )}
    </div>
  )
}
