import { FILTER_FIELDS, type FilterKey, type FilterValues } from '../hooks/use-context';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import type { Filters } from '@/lib/core/common/ds/types/filter';
import { isSingleFilter } from '@/lib/core/common/ds/types/filter';

const ALL_LABEL = '(All)';

export function createDefaultFilterValues(
  initialOptions: Record<FilterKey, string[]>,
): FilterValues {
  return FILTER_FIELDS.reduce<FilterValues>((acc, key) => {
    acc[key] = [...(initialOptions[key] ?? [])];
    return acc;
  }, {} as FilterValues);
}

export function applyFilterValues(
  rows: readonly TableauReport[],
  values: FilterValues,
  options?: { exclude?: FilterKey[] },
): TableauReport[] {
  if (!rows.length) return [];

  const exclusions = new Set(options?.exclude ?? []);

  return rows.filter((row) => {
    return FILTER_FIELDS.every((key) => {
      if (exclusions.has(key)) {
        return true;
      }
      const selections = values[key];
      if (!selections || selections.length === 0 || selections.includes(ALL_LABEL)) {
        return true;
      }
      const rawValue = row[key as keyof TableauReport];
      if (rawValue == null) return false;
      const value = String(rawValue);
      return selections.includes(value);
    });
  });
}

export function valuesToFilters(values: FilterValues): Filters<TableauReport> {
  return FILTER_FIELDS.reduce<Filters<TableauReport>>((acc, key) => {
    const selections = values[key]?.filter((value) => value && value !== ALL_LABEL) ?? [];
    if (selections.length > 0) {
      acc.push({ [key]: { in: selections } } as Filters<TableauReport>[number]);
    }
    return acc;
  }, []);
}

export function cloneFilterValues(values: FilterValues): FilterValues {
  return FILTER_FIELDS.reduce<FilterValues>((acc, key) => {
    acc[key] = [...(values[key] ?? [])];
    return acc;
  }, {} as FilterValues);
}

export function filtersToValues(
  filters: Filters<TableauReport> | undefined,
  initialOptions: Record<FilterKey, string[]>,
): FilterValues {
  if (!filters || filters.length === 0) {
    return createDefaultFilterValues(initialOptions);
  }

  const next = createDefaultFilterValues(initialOptions);

  filters.forEach((entry) => {
    if (!isSingleFilter(entry)) return;
    const [key] = Object.keys(entry) as FilterKey[];
    if (!key || !FILTER_FIELDS.includes(key)) return;

    const condition = (entry as Record<string, any>)[key];
    if (!condition) return;

    if (Array.isArray(condition.in) && condition.in.length > 0) {
      next[key] = [...condition.in];
      return;
    }

    const fallbackKey = ['like', 'is', 'eq'].find((candidate) => condition[candidate] != null);
    if (fallbackKey) {
      const value = condition[fallbackKey];
      if (value != null) {
        next[key] = [String(value)];
      }
    }
  });

  return next;
}
