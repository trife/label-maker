import { inToPx, pxToIn, formatUnit } from '../../utils/presets.js'

export default function PropertiesPanel({ field, csvHeaders, onUpdate, onDelete, onDeselect, labelSize, unit }) {
  if (!field) {
    return (
      <div className="properties-panel empty">
        <p>Select a field to edit its properties.</p>
      </div>
    )
  }

  function num(val) {
    return isNaN(val) ? 0 : val
  }

  function pxToDisplay(px) {
    return formatUnit(pxToIn(px), unit)
  }

  function displayToPx(val) {
    const inches = unit === 'mm' ? parseFloat(val) / 25.4 : parseFloat(val)
    return inToPx(inches)
  }

  return (
    <div className="properties-panel">
      <div className="panel-header">
        <h3>{field.type === 'text' ? 'Text Field' : 'QR Code Field'}</h3>
        <div className="panel-header-actions">
          <button
            className={`btn-lock-sm ${field.locked ? 'locked' : ''}`}
            onClick={() => onUpdate({ locked: !field.locked })}
            title={field.locked ? 'Unlock field' : 'Lock field'}
          >
            {field.locked ? '🔒' : '🔓'}
          </button>
          <button className="btn-danger-sm" onClick={onDelete} title="Delete field">Delete</button>
        </div>
      </div>

      <section>
        <h4>Content</h4>
        <div className="prop-row">
          <label>Column</label>
          <select
            value={field.column || '__static__'}
            onChange={(e) => onUpdate({ column: e.target.value === '__static__' ? null : e.target.value })}
          >
            <option value="__static__">Static text</option>
            {csvHeaders.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </div>
        {!field.column && (
          <div className="prop-row">
            <label>Value</label>
            <input
              type="text"
              value={field.staticValue || ''}
              onChange={(e) => onUpdate({ staticValue: e.target.value })}
            />
          </div>
        )}
        {field.type === 'text' && (
          <>
            <div className="prop-row">
              <label>Prefix</label>
              <input
                type="text"
                placeholder="e.g. ID: "
                value={field.prefix || ''}
                onChange={(e) => onUpdate({ prefix: e.target.value })}
              />
            </div>
            <div className="prop-row">
              <label>Suffix</label>
              <input
                type="text"
                placeholder="e.g.  kg"
                value={field.suffix || ''}
                onChange={(e) => onUpdate({ suffix: e.target.value })}
              />
            </div>
          </>
        )}
      </section>

      <section>
        <h4>Position &amp; Size</h4>
        <div className="prop-row">
          <label>X ({unit})</label>
          <input
            type="number"
            step={unit === 'mm' ? '0.5' : '0.01'}
            value={pxToDisplay(field.x)}
            onChange={(e) => onUpdate({ x: Math.max(0, num(displayToPx(e.target.value))) })}
          />
        </div>
        <div className="prop-row">
          <label>Y ({unit})</label>
          <input
            type="number"
            step={unit === 'mm' ? '0.5' : '0.01'}
            value={pxToDisplay(field.y)}
            onChange={(e) => onUpdate({ y: Math.max(0, num(displayToPx(e.target.value))) })}
          />
        </div>
        {field.type === 'qr' ? (
          <div className="prop-row">
            <label>Size ({unit})</label>
            <input
              type="number"
              step={unit === 'mm' ? '0.5' : '0.01'}
              min="0"
              value={pxToDisplay(field.width)}
              onChange={(e) => { const s = Math.max(10, num(displayToPx(e.target.value))); onUpdate({ width: s, height: s }) }}
            />
          </div>
        ) : (
          <>
            <div className="prop-row">
              <label>W ({unit})</label>
              <input
                type="number"
                step={unit === 'mm' ? '0.5' : '0.01'}
                min="0"
                value={pxToDisplay(field.width)}
                onChange={(e) => onUpdate({ width: Math.max(10, num(displayToPx(e.target.value))) })}
              />
            </div>
            <div className="prop-row">
              <label>H ({unit})</label>
              <input
                type="number"
                step={unit === 'mm' ? '0.5' : '0.01'}
                min="0"
                value={pxToDisplay(field.height)}
                onChange={(e) => onUpdate({ height: Math.max(10, num(displayToPx(e.target.value))) })}
              />
            </div>
          </>
        )}
      </section>

      {field.type === 'text' && (
        <section>
          <h4>Text Style</h4>
          <div className="prop-row">
            <label>Font size (pt)</label>
            <input
              type="number"
              min="4"
              max="200"
              value={field.fontSize || 12}
              onChange={(e) => onUpdate({ fontSize: Math.max(4, parseInt(e.target.value) || 12) })}
            />
          </div>
          <div className="prop-row">
            <label>Style</label>
            <div className="style-toggles">
              <button
                className={`style-btn ${field.fontWeight === 'bold' ? 'active' : ''}`}
                onClick={() => onUpdate({ fontWeight: field.fontWeight === 'bold' ? 'normal' : 'bold' })}
              >
                <strong>B</strong>
              </button>
              <button
                className={`style-btn ${field.fontStyle === 'italic' ? 'active' : ''}`}
                onClick={() => onUpdate({ fontStyle: field.fontStyle === 'italic' ? 'normal' : 'italic' })}
              >
                <em>I</em>
              </button>
            </div>
          </div>
          <div className="prop-row">
            <label>Align</label>
            <div className="style-toggles">
              {['left', 'center', 'right'].map((a) => (
                <button
                  key={a}
                  className={`style-btn ${(field.textAlign || 'left') === a ? 'active' : ''}`}
                  onClick={() => onUpdate({ textAlign: a })}
                  title={a}
                >
                  {a === 'left' ? '⬅' : a === 'center' ? '↔' : '➡'}
                </button>
              ))}
            </div>
          </div>
          <div className="prop-row">
            <label>Color</label>
            <input
              type="color"
              value={field.color || '#000000'}
              onChange={(e) => onUpdate({ color: e.target.value })}
            />
          </div>
          <div className="prop-row">
            <label>Wrap</label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={!field.noWrap}
                onChange={(e) => onUpdate({ noWrap: !e.target.checked })}
              />
              Word wrap
            </label>
          </div>
        </section>
      )}

      {field.type === 'qr' && (
        <section>
          <h4>QR Options</h4>
          <div className="prop-row">
            <label>Error correction</label>
            <select
              value={field.errorCorrection || 'M'}
              onChange={(e) => onUpdate({ errorCorrection: e.target.value })}
            >
              <option value="L">L – Low (7%)</option>
              <option value="M">M – Medium (15%)</option>
              <option value="Q">Q – Quartile (25%)</option>
              <option value="H">H – High (30%)</option>
            </select>
          </div>
        </section>
      )}

      <div className="panel-footer">
        <button className="btn-save-field" onClick={onDeselect}>
          Done
        </button>
      </div>
    </div>
  )
}
