import { describe, expect, it } from "vitest";
import { crc32, zipStore } from "./zip";

const encoder = new TextEncoder();

/** Lector de zip mínimo para verificar lo que escribe `zipStore`. */
function readZip(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const eocd = bytes.length - 22;
  expect(view.getUint32(eocd, true)).toBe(0x06054b50);
  const count = view.getUint16(eocd + 10, true);
  let cursor = view.getUint32(eocd + 16, true);
  const files: { name: string; data: Uint8Array; crc: number; declaredCrc: number }[] = [];
  for (let index = 0; index < count; index += 1) {
    expect(view.getUint32(cursor, true)).toBe(0x02014b50);
    const method = view.getUint16(cursor + 10, true);
    const crc = view.getUint32(cursor + 16, true);
    const size = view.getUint32(cursor + 20, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const offset = view.getUint32(cursor + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
    expect(method).toBe(0);
    expect(view.getUint32(offset, true)).toBe(0x04034b50);
    const localNameLength = view.getUint16(offset + 26, true);
    const dataStart = offset + 30 + localNameLength;
    const data = bytes.subarray(dataStart, dataStart + size);
    files.push({ name, data, crc: crc32(data), declaredCrc: crc });
    cursor += 46 + nameLength;
  }
  return files;
}

describe("CRC-32", () => {
  it("coincide con los vectores conocidos", () => {
    expect(crc32(new Uint8Array())).toBe(0);
    expect(crc32(encoder.encode("123456789"))).toBe(0xcbf43926);
    expect(crc32(encoder.encode("a"))).toBe(0xe8b7be43);
  });
});

describe("zip sin compresión", () => {
  it("guarda nombres, contenidos y CRC verificables", () => {
    const files = readZip(
      zipStore([
        { name: "uno.xml", data: encoder.encode("<a/>") },
        { name: "carpeta/ÜL.txt", data: encoder.encode("hola mundo") },
      ]),
    );

    expect(files.map((file) => file.name)).toEqual(["uno.xml", "carpeta/ÜL.txt"]);
    expect(new TextDecoder().decode(files[0]!.data)).toBe("<a/>");
    expect(new TextDecoder().decode(files[1]!.data)).toBe("hola mundo");
    for (const file of files) expect(file.crc).toBe(file.declaredCrc);
  });

  it("es determinista: el mismo contenido da los mismos bytes", () => {
    const entry = [{ name: "hoja.xml", data: encoder.encode("<x/>") }];
    expect(Array.from(zipStore(entry))).toEqual(Array.from(zipStore(entry)));
  });
});
