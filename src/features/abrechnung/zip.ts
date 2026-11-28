/**
 * Escritor de ZIP mínimo (método "store", sin compresión) para armar el `.xlsx`.
 *
 * Un `.xlsx` es un zip con partes XML. Guardar sin comprimir es válido y evita cualquier
 * dependencia: sólo hacen falta las cabeceras del formato y el CRC-32 de cada entrada.
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

/** CRC-32 (IEEE 802.3), el que espera el zip. */
export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) {
    crc = CRC_TABLE[(crc ^ bytes[index]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export interface ZipEntry {
  /** Ruta dentro del zip, con `/` como separador. */
  name: string;
  data: Uint8Array;
}

/** Fecha DOS fija: el archivo sale siempre igual, byte por byte. */
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
/** Bit 11: los nombres van en UTF-8 (necesario para "ÜL"). */
const FLAG_UTF8 = 0x0800;

const LOCAL_HEADER = 30;
const CENTRAL_HEADER = 46;
const END_OF_CENTRAL = 22;

function writeU16(view: DataView, offset: number, value: number): void {
  view.setUint16(offset, value, true);
}

function writeU32(view: DataView, offset: number, value: number): void {
  view.setUint32(offset, value >>> 0, true);
}

/** Arma el zip con todas las entradas, sin comprimir. */
export function zipStore(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const prepared = entries.map((entry) => ({
    name: encoder.encode(entry.name),
    data: entry.data,
    crc: crc32(entry.data),
  }));

  const localSize = prepared.reduce((sum, entry) => sum + LOCAL_HEADER + entry.name.length + entry.data.length, 0);
  const centralSize = prepared.reduce((sum, entry) => sum + CENTRAL_HEADER + entry.name.length, 0);

  const bytes = new Uint8Array(localSize + centralSize + END_OF_CENTRAL);
  const view = new DataView(bytes.buffer);
  const offsets: number[] = [];
  let cursor = 0;

  for (const entry of prepared) {
    offsets.push(cursor);
    writeU32(view, cursor, 0x04034b50);
    writeU16(view, cursor + 4, 20);
    writeU16(view, cursor + 6, FLAG_UTF8);
    writeU16(view, cursor + 8, 0);
    writeU16(view, cursor + 10, DOS_TIME);
    writeU16(view, cursor + 12, DOS_DATE);
    writeU32(view, cursor + 14, entry.crc);
    writeU32(view, cursor + 18, entry.data.length);
    writeU32(view, cursor + 22, entry.data.length);
    writeU16(view, cursor + 26, entry.name.length);
    writeU16(view, cursor + 28, 0);
    cursor += LOCAL_HEADER;
    bytes.set(entry.name, cursor);
    cursor += entry.name.length;
    bytes.set(entry.data, cursor);
    cursor += entry.data.length;
  }

  const centralStart = cursor;
  prepared.forEach((entry, index) => {
    writeU32(view, cursor, 0x02014b50);
    writeU16(view, cursor + 4, 20);
    writeU16(view, cursor + 6, 20);
    writeU16(view, cursor + 8, FLAG_UTF8);
    writeU16(view, cursor + 10, 0);
    writeU16(view, cursor + 12, DOS_TIME);
    writeU16(view, cursor + 14, DOS_DATE);
    writeU32(view, cursor + 16, entry.crc);
    writeU32(view, cursor + 20, entry.data.length);
    writeU32(view, cursor + 24, entry.data.length);
    writeU16(view, cursor + 28, entry.name.length);
    writeU16(view, cursor + 30, 0);
    writeU16(view, cursor + 32, 0);
    writeU16(view, cursor + 34, 0);
    writeU16(view, cursor + 36, 0);
    writeU32(view, cursor + 38, 0);
    writeU32(view, cursor + 42, offsets[index]!);
    cursor += CENTRAL_HEADER;
    bytes.set(entry.name, cursor);
    cursor += entry.name.length;
  });

  writeU32(view, cursor, 0x06054b50);
  writeU16(view, cursor + 4, 0);
  writeU16(view, cursor + 6, 0);
  writeU16(view, cursor + 8, prepared.length);
  writeU16(view, cursor + 10, prepared.length);
  writeU32(view, cursor + 12, centralSize);
  writeU32(view, cursor + 16, centralStart);
  writeU16(view, cursor + 20, 0);

  return bytes;
}
