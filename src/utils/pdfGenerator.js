import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { pxToIn } from './presets.js'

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

export async function generatePDF(labelSize, fields, csvRows) {
  const wIn = labelSize.width
  const hIn = labelSize.height

  const doc = new jsPDF({
    orientation: wIn >= hIn ? 'landscape' : 'portrait',
    unit: 'in',
    format: [wIn, hIn],
  })

  // Pre-generate QR codes for all unique values to avoid re-rendering
  const qrCache = new Map()
  const qrFields = fields.filter((f) => f.type === 'qr')
  for (const row of csvRows) {
    for (const field of qrFields) {
      const val = getFieldValue(field, row)
      if (!qrCache.has(val)) {
        qrCache.set(val, await generateQrDataUrl(val, field.errorCorrection))
      }
    }
  }

  csvRows.forEach((row, rowIndex) => {
    if (rowIndex > 0) doc.addPage([wIn, hIn])

    for (const field of fields) {
      const x = pxToIn(field.x)
      const y = pxToIn(field.y)
      const w = pxToIn(field.width)
      const h = pxToIn(field.height)
      const value = getFieldValue(field, row)

      if (field.type === 'text') {
        const fontSizePt = field.fontSize || 12
        doc.setFontSize(fontSizePt)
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
        const r = parseInt(hex.slice(0, 2), 16)
        const g = parseInt(hex.slice(2, 4), 16)
        const b = parseInt(hex.slice(4, 6), 16)
        doc.setTextColor(r, g, b)

        const align = field.textAlign || 'left'
        const textX = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x

        if (field.noWrap) {
          doc.text(String(value), textX, y, { align, baseline: 'top' })
        } else {
          const lines = doc.splitTextToSize(String(value), w)
          doc.text(lines, textX, y, { align, baseline: 'top' })
        }
      } else if (field.type === 'qr') {
        const dataUrl = qrCache.get(value)
        if (dataUrl) {
          doc.addImage(dataUrl, 'PNG', x, y, w, h)
        }
      }
    }
  })

  doc.save('labels.pdf')
}
