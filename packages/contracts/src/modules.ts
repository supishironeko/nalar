export const DOMAIN_IDS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export type DomainId = (typeof DOMAIN_IDS)[number];

export const MODULE_IDS = [
  'A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07',
  'B01', 'B02', 'B03', 'B04', 'B05', 'B06',
  'C01', 'C02', 'C03', 'C04', 'C05', 'C06',
  'D01', 'D02', 'D03', 'D04', 'D05', 'D06',
  'E01', 'E02', 'E03', 'E04', 'E05', 'E06', 'E07', 'E08',
  'F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08',
] as const;
export type ModuleId = (typeof MODULE_IDS)[number];

const MODULE_ID_SET: ReadonlySet<string> = new Set(MODULE_IDS);

export function isModuleId(value: unknown): value is ModuleId {
  return typeof value === 'string' && MODULE_ID_SET.has(value);
}
