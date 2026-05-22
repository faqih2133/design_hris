/**
 * Baca export kolom SQL Server (tab-separated):
 * TableName, ColumnName, DataTypeName, max_length, precision, scale, is_nullable
 * Menghasilkan src/data/schemaCatalog.generated.json
 *
 * Usage: node scripts/import-schema-tsv.mjs [path/to/file.tsv]
 * Default input: data/hris-schema.tsv
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

const DEFAULT_INPUT = join(root, 'data', 'hris-schema.tsv')
const OUTPUT = join(root, 'src', 'data', 'schemaCatalog.generated.json')

const VERSIONS = [
  { id: 'current', label: 'Data terkini' },
  { id: 'y2024', label: 'Arsip 2024' },
  { id: 'full', label: 'Seluruh periode' },
]

/** @param {string} dt */
function mapValueType(dt, maxLength) {
  const t = (dt ?? '').toLowerCase()
  if (
    t === 'int' ||
    t === 'bigint' ||
    t === 'smallint' ||
    t === 'tinyint' ||
    t === 'bit' ||
    t === 'float' ||
    t === 'real' ||
    t === 'decimal' ||
    t === 'numeric' ||
    t === 'money'
  ) {
    return 'number'
  }
  if (t === 'datetime' || t === 'datetime2' || t === 'date') return 'date'
  if (t === 'time') return 'string'
  if (t === 'uniqueidentifier' || t === 'hierarchyid' || t === 'sysname') return 'string'
  if (t === 'varchar' || t === 'nvarchar' || t === 'char' || t === 'nchar' || t === 'text') {
    const ml = Number(maxLength)
    if (ml > 0 && ml <= 400) return 'category'
    if (ml === -1) return 'string'
    return 'string'
  }
  return 'string'
}

/** @param {string} sqlType */
function sqlMeta(sqlType) {
  return { sqlDataType: sqlType }
}

function slugTable(name) {
  return String(name)
    .replace(/[^a-zA-Z0-9_]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .toLowerCase()
}

function looksLikeFkInt(columnName, valueType) {
  if (valueType !== 'number') return false
  return /^ID[A-Z_]/.test(columnName) || /^Id[A-Z]/.test(columnName)
}

function looksLikeMeasureName(name) {
  return /^(Jumlah|Total|Nilai|Berat|Count|Kuota|Potongan|Persentase|Skor|Grading|Urutan)/i.test(
    name,
  )
}

/**
 * @param {{ id: string, type: string, label: string, sqlDataType?: string, nullable?: boolean, maxLength?: number }[]} cols
 */
function assignRoles(cols) {
  let dimSet = false
  let measSet = false
  const out = cols.map((c) => ({ ...c }))

  for (const c of out) {
    if (c.role) continue
    if (!dimSet && (c.type === 'category' || c.type === 'date')) {
      c.role = 'dimension'
      dimSet = true
      continue
    }
    if (!dimSet && c.type === 'string' && c.maxLength && c.maxLength > 0 && c.maxLength <= 200) {
      c.role = 'dimension'
      dimSet = true
      continue
    }
  }

  for (const c of out) {
    if (c.role) continue
    if (!measSet && c.type === 'number') {
      if (looksLikeFkInt(c.id, c.type) && !looksLikeMeasureName(c.id)) continue
      c.role = 'measure'
      measSet = true
      break
    }
  }

  if (!measSet) {
    const firstNum = out.find((c) => c.type === 'number')
    if (firstNum) firstNum.role = 'measure'
  }
  if (!dimSet) {
    const firstCat = out.find((c) => c.type === 'category' || c.type === 'string' || c.type === 'date')
    if (firstCat) firstCat.role = 'dimension'
  }

  for (const c of out) {
    if (!c.role) c.role = 'attribute'
  }

  return out
}

function parseTsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length === 0) return []
  const header = lines[0].split('\t').map((s) => s.trim())
  const idx = (name) => header.findIndex((h) => h.toLowerCase() === name.toLowerCase())
  const iTable = idx('TableName')
  const iCol = idx('ColumnName')
  const iType = idx('DataTypeName')
  const iMax = idx('max_length')
  const iPrec = idx('precision')
  const iScale = idx('scale')
  const iNull = idx('is_nullable')
  if (iTable < 0 || iCol < 0 || iType < 0) {
    throw new Error('Header harus memuat TableName, ColumnName, DataTypeName')
  }

  const rows = []
  for (let li = 1; li < lines.length; li++) {
    const parts = lines[li].split('\t')
    if (parts.length < 3) continue
    rows.push({
      table: parts[iTable]?.trim(),
      column: parts[iCol]?.trim(),
      dataType: parts[iType]?.trim(),
      maxLength: iMax >= 0 ? Number(parts[iMax]) : undefined,
      precision: iPrec >= 0 ? Number(parts[iPrec]) : undefined,
      scale: iScale >= 0 ? Number(parts[iScale]) : undefined,
      nullable: iNull >= 0 ? parts[iNull]?.trim() === '1' : undefined,
    })
  }
  return rows
}

function main() {
  const arg = process.argv[2]
  const inputPath = arg
    ? /^([A-Za-z]:)?[\\/]/.test(arg)
      ? arg
      : join(process.cwd(), arg)
    : DEFAULT_INPUT
  let text
  try {
    text = readFileSync(inputPath, 'utf8')
  } catch {
    console.warn('Input tidak ditemukan:', inputPath)
    const empty = { generated: true, source: inputPath, generatedAt: new Date().toISOString(), datasets: [] }
    mkdirSync(dirname(OUTPUT), { recursive: true })
    writeFileSync(OUTPUT, JSON.stringify(empty, null, 2), 'utf8')
    console.log('Menulis katalog kosong →', OUTPUT)
    process.exit(0)
    return
  }

  const parsed = parseTsv(text)
  const byTable = new Map()
  for (const r of parsed) {
    if (!r.table || !r.column) continue
    if (!byTable.has(r.table)) byTable.set(r.table, [])
    byTable.get(r.table).push(r)
  }

  const datasets = []
  const usedIds = new Set()

  for (const [tableName, trows] of byTable.entries()) {
    const slug = slugTable(tableName)
    let id = `tbl_${slug}`
    if (usedIds.has(id)) {
      let n = 2
      while (usedIds.has(`${id}_${n}`)) n++
      id = `${id}_${n}`
    }
    usedIds.add(id)

    const rawCols = trows.map((r) => {
      const vt = mapValueType(r.dataType, r.maxLength ?? -1)
      const col = {
        id: r.column,
        label: r.column.replace(/([a-z])([A-Z])/g, '$1 $2'),
        type: vt,
        ...sqlMeta(r.dataType),
        nullable: r.nullable,
      }
      if (vt === 'string' || vt === 'category') {
        if (r.maxLength !== undefined && !Number.isNaN(Number(r.maxLength))) {
          col.maxLength = Number(r.maxLength)
        }
      }
      return col
    })

    const columns = assignRoles(rawCols)

    datasets.push({
      id,
      label: String(tableName).replace(/_/g, ' ').replace(/\s+/g, ' ').trim(),
      tableName,
      description: `Kolom dari skema (${columns.length} kolom).`,
      columns,
      versionOptions: VERSIONS,
    })
  }

  datasets.sort((a, b) => a.tableName.localeCompare(b.tableName))

  const payload = {
    generated: true,
    source: inputPath.replace(/\\/g, '/'),
    generatedAt: new Date().toISOString(),
    datasets,
  }

  mkdirSync(dirname(OUTPUT), { recursive: true })
  writeFileSync(OUTPUT, JSON.stringify(payload, null, 2), 'utf8')
  console.log('Datasets:', datasets.length, '→', OUTPUT)
}

main()
