import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { pxToIn } from './presets.js'

// Avery 5960 / 5160 sheet geometry (US Letter, 30 labels).
const SHEET = {
  width: 8.5,
  height: 11,
  left: 0.1875,
  top: 0.5,
  columnPitch: 2.75,
  rowPitch: 1,
  columns: 3,
  rows: 10,
}

async function generateQrDataUrl(value, errorCorrectionLevel) {
  try {
    return await QRCode.toDataURL(value || ' ', {
      errorCorrectionLevel: errorCorrectionLevel || 'M',
      margin: 1,
      width: 256,
    })
  } catch {
    return null
  }
}

function getFieldValue(field, row) {
  const core = field.column && row ? (row[field.column] ?? '') : (field.staticValue || '')
  return `${field.prefix || ''}${core}${field.suffix || ''}`
}

function drawLabel(doc, labelSize, fields, row, qrCache, offsetX, offsetY) {
  for (const field of fields) {
    const x = offsetX + pxToIn(field.x)
    const y = offsetY + pxToIn(field.y)
    const w = pxToIn(field.width)
    const h = pxToIn(field.height)
    const value = getFieldValue(field, row)

    if (field.type === 'text') {
      doc.setFontSize(field.fontSize || 12)
      doc.setFont(
        'helvetica',
        field.fontWeight === 'bold' && field.fontStyle === 'italic'
          ? 'bolditalic'
          : field.fontWeight === 'bold'
          ? 'bold'
          : field.fontStyle === 'italic'
          ? 'italic'
          : 'normal'
      )
      const hex = (field.color || '#000000').replace('#', '')
      doc.setTextColor(
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16)
      )
      const align = field.textAlign || 'left'
      const textX = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x
      if (field.noWrap) {
        doc.text(String(value), textX, y, { align, baseline: 'top' })
      } else {
        doc.text(doc.splitTextToSize(String(value), w), textX, y, { align, baseline: 'top' })
      }
    } else if (field.type === 'qr') {
      const dataUrl = qrCache.get(value)
      if (dataUrl) doc.addImage(dataUrl, 'PNG', x, y, w, h)
    }
  }
}

export async function generatePDF(labelSize, fields, csvRows, labelsPerRow = 3) {
  const perRow = Math.max(1, Math.min(3, Number(labelsPerRow) || 3))
  const labelWidth = labelSize.width
  const labelHeight = labelSize.height
  if (labelWidth > 2.625 || labelHeight > 1) {
    throw new Error('Avery 5960 sheets require labels no larger than 2.625 × 1 in. Please adjust the label dimensions in Label Options.')
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'in', format: [SHEET.width, SHEET.height] })
  const qrCache = new Map()
  const qrFields = fields.filter((f) => f.type === 'qr')
  for (const row of csvRows) {
    for (const field of qrFields) {
      const val = getFieldValue(field, row)
      if (!qrCache.has(val)) qrCache.set(val, await generateQrDataUrl(val, field.errorCorrection))
    }
  }

  const labelsPerSheet = perRow * SHEET.rows
  csvRows.forEach((row, index) => {
    const position = index % labelsPerSheet
    const rowOnSheet = Math.floor(position / perRow)
    const columnOnSheet = position % perRow
    if (index > 0 && position === 0) doc.addPage([SHEET.width, SHEET.height], 'portrait')

    const offsetX = SHEET.left + columnOnSheet * SHEET.columnPitch
    const offsetY = SHEET.top + rowOnSheet * SHEET.rowPitch
    drawLabel(doc, labelSize, fields, row, qrCache, offsetX, offsetY)
  })

  doc.save('labels-avery-5960.pdf')
}
