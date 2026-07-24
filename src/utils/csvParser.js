
// src/utils/csvParser.js
import Papa from 'papaparse'

// Expected CSV columns (case-insensitive, order doesn't matter):
// customer_name, product_name, order_value, order_date
export function parseCSVFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, '_'),
      complete: (results) => resolve({ rows: results.data, errors: results.errors, fields: results.meta.fields }),
      error: (err) => reject(err),
    })
  })
}

// Validates that the minimum required columns exist, AND that there's at
// least one actual data row (a header-only CSV would otherwise pass column
// checks and silently upload nothing).
export function validateRows(fields = [], rowCount = 0) {
  const required = ['customer_name', 'product_name', 'order_value', 'order_date']
  const missing = required.filter((r) => !fields.includes(r))
  if (missing.length > 0) return { valid: false, missing, empty: false }
  if (rowCount === 0) return { valid: false, missing: [], empty: true }
  return { valid: true, missing: [], empty: false }
}
