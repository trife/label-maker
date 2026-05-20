import { useState, useRef } from 'react'
import { parseCSV } from '../../utils/csvParser.js'

export default function CsvImport({ csvData, setCsvData, onNext, onBack }) {
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef()

  async function handleFile(file) {
    if (!file) return
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      setError('Please upload a CSV file.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const data = await parseCSV(file)
      if (data.headers.length === 0) {
        setError('CSV has no columns.')
        return
      }
      if (data.rows.length === 0) {
        setError('CSV has no data rows.')
        return
      }
      setCsvData(data)
    } catch (e) {
      setError(e.message || 'Failed to parse CSV.')
    } finally {
      setLoading(false)
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const previewRows = csvData.rows.slice(0, 5)

  return (
    <div className="step-panel">
      <h2>Import CSV</h2>
      <p className="step-desc">Upload a CSV file. Each row will become one label.</p>

      <div
        className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
      >
        {loading ? (
          <span>Parsing...</span>
        ) : csvData.rows.length > 0 ? (
          <span>
            {csvData.rows.length} rows · {csvData.headers.length} columns — click to replace
          </span>
        ) : (
          <span>Drop a CSV file here, or click to browse</span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      {error && <p className="error-msg">{error}</p>}

      {csvData.headers.length > 0 && (
        <div className="csv-preview">
          <h3>Preview (first {previewRows.length} rows)</h3>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {csvData.headers.map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i}>
                    {csvData.headers.map((h) => <td key={h}>{row[h]}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="step-actions">
        {onBack && <button className="btn-secondary" onClick={onBack}>Back</button>}
        <button
          className="btn-primary"
          onClick={onNext}
          disabled={csvData.rows.length === 0}
        >
          Next: Label Options
        </button>
      </div>
    </div>
  )
}
