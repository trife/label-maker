import Papa from 'papaparse'

export function parseCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0 && results.data.length === 0) {
          reject(new Error(results.errors[0].message))
          return
        }
        const headers = results.meta.fields || []
        resolve({ headers, rows: results.data })
      },
      error: (err) => reject(err),
    })
  })
}
