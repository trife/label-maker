import { useState, useCallback } from 'react'
import { nanoid } from 'nanoid'

const DEFAULT_LABEL_SIZE = { width: 4, height: 2, unit: 'in' }

function defaultTextField(x, y) {
  return {
    id: nanoid(),
    type: 'text',
    x,
    y,
    width: 120,
    height: 24,
    column: null,
    staticValue: 'Text',
    prefix: '',
    suffix: '',
    noWrap: false,
    locked: false,
    fontSize: 12,
    fontWeight: 'normal',
    fontStyle: 'normal',
    textAlign: 'left',
    color: '#000000',
  }
}

function defaultQrField(x, y) {
  return {
    id: nanoid(),
    type: 'qr',
    x,
    y,
    width: 72,
    height: 72,
    column: null,
    staticValue: 'https://example.com',
    locked: false,
    errorCorrection: 'M',
  }
}

export function useDesigner() {
  const [currentStep, setCurrentStep] = useState(0)
  const [labelSize, setLabelSize] = useState(DEFAULT_LABEL_SIZE)
  const [csvData, setCsvData] = useState({ headers: [], rows: [] })
  const [fields, setFields] = useState([])
  const [selectedFieldId, setSelectedFieldId] = useState(null)
  const [gridEnabled, setGridEnabled] = useState(true)
  const [previewRowIndex, setPreviewRowIndex] = useState(0)
  const [placingFieldType, setPlacingFieldType] = useState(null)

  const startPlacingText = useCallback(() => setPlacingFieldType('text'), [])
  const startPlacingQr = useCallback(() => setPlacingFieldType('qr'), [])
  const cancelPlacing = useCallback(() => setPlacingFieldType(null), [])

  const placeField = useCallback((type, x, y) => {
    const field = type === 'qr' ? defaultQrField(x, y) : defaultTextField(x, y)
    setFields((prev) => [...prev, field])
    setSelectedFieldId(field.id)
    setPlacingFieldType(null)
  }, [])

  const updateField = useCallback((id, changes) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...changes } : f)))
  }, [])

  const deleteField = useCallback((id) => {
    setFields((prev) => prev.filter((f) => f.id !== id))
    setSelectedFieldId((prev) => (prev === id ? null : prev))
  }, [])

  const loadTemplate = useCallback((template) => {
    setLabelSize(template.labelSize)
    setFields(template.fields.map((f) => ({ ...f, locked: true })))
    setSelectedFieldId(null)
    setPlacingFieldType(null)
  }, [])

  const selectedField = fields.find((f) => f.id === selectedFieldId) ?? null

  return {
    currentStep, setCurrentStep,
    labelSize, setLabelSize,
    csvData, setCsvData,
    fields,
    selectedFieldId, setSelectedFieldId,
    selectedField,
    gridEnabled, setGridEnabled,
    previewRowIndex, setPreviewRowIndex,
    placingFieldType,
    startPlacingText,
    startPlacingQr,
    cancelPlacing,
    placeField,
    updateField,
    deleteField,
    loadTemplate,
  }
}
