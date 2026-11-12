/** Dinero en EUR con formato alemán estable: la factura del Verein está en euros. */
export function formatEur(value: number): string {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(value);
}

/** Horas con un decimal y la coma/el punto del idioma activo. */
export function formatHours(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
}
