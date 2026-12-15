export function formatCapacity(value: string): string {
  return value.replace(/\b(\d+(?:\.\d+)?)\s*ml\b/gi, "$1 mL");
}
