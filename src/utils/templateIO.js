export function saveTemplate(labelSize, fields) {
  const template = { version: 1, labelSize, fields }
  const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'label-template.json'
  a.click()
  URL.revokeObjectURL(url)
}

export function loadTemplate(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const tpl = JSON.parse(e.target.result)
        if (!tpl.fields || !Array.isArray(tpl.fields) || !tpl.labelSize) {
          reject(new Error('Invalid template file.'))
          return
        }
        resolve(tpl)
      } catch {
        reject(new Error('Could not parse template file.'))
      }
    }
    reader.onerror = () => reject(new Error('Could not read file.'))
    reader.readAsText(file)
  })
}
