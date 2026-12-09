export function parseItemsParam(raw: string | undefined): Map<number, number> | null {
  if (!raw) return null;
  const map = new Map<number, number>();
  for (const part of raw.split(",")) {
    const [idPart, qtyPart] = part.split(":");
    const id = Number(idPart);
    const qty = Number(qtyPart);
    if (!Number.isInteger(id) || id <= 0) return null;
    if (!Number.isInteger(qty) || qty <= 0) return null;
    map.set(id, (map.get(id) ?? 0) + qty);
  }
  return map.size > 0 ? map : null;
}
