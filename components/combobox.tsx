/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MultiCombobox } from '@/components/core/multi-combobox';
import { Button } from '@/components/ui/button';
import { maskString } from '@/components/core/utils/demoMask';
import { useCustomerContext } from '@/components/dashboard/common/context';
import {
  FILTER_FIELDS,
  type FilterKey,
  type FilterValues,
  useFilter,
} from '../hooks/use-context';
import { useTableauReportData } from '../hooks/use-data-context';
import {
  createDefaultFilterValues,
  filtersToValues,
  valuesToFilters,
} from '../utils/filter-helpers';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { Personalization, type PersonalizationTab } from '@/components/core/page/personalization';
import type { SavedSearchPayload } from '@/lib/common/ds/types/core/SavedSearch';
import type { Filters } from '@/lib/core/common/ds/types/filter';
import { useCategoryKeyState, useChartTypeState, useSortByState } from './state';
import type { CategoryKey, ChartType, SortKey } from './types';

const MASKABLE_FIELDS: FilterKey[] = ['metroOneRegion', 'siteName', 'ein', 'employeeName'];

const FILTER_LABELS: Record<FilterKey, string> = {
  clientName: 'Client',
  metroOneRegion: 'Region',
  siteName: 'Site',
  ein: 'EIN',
  employeeName: 'Employee Name',
  shiftStartPunctuality: 'Shift Start Punctuality',
  status: 'Active',
  schDatetimeInText: 'Start Times',
  schDay: 'Start Dates',
  schDatetimeIn: 'Start DateTime',
};

type SavedViewCustomState = {
  chartType?: ChartType;
  sortBy?: SortKey;
  categoryKey?: CategoryKey;
};

export default function CascadingMultiCombos({
  clientName,
  isDemo,
}: {
  clientName: string;
  isDemo?: boolean;
}) {
  const { rows, isLoading } = useTableauReportData();
  const { customerName } = useCustomerContext();
  const {
    values,
    getOptions,
    setValues,
    initialOptions,
    setInitialOptions,
    clearInteractiveKey,
    clearAllInteractive,
  } = useFilter();
  const [chartType, setChartType] = useChartTypeState();
  const [sortBy, setSortBy] = useSortByState();
  const [categoryKey, setCategoryKey] = useCategoryKeyState();
  const pendingView = useRef<SavedSearchPayload<TableauReport> | undefined>(undefined);
  const hasRestoredFromStorage = useRef(false);
  const [stagedValues, setStagedValues] = useState<FilterValues>({
    clientName: [],
    metroOneRegion: [],
    siteName: [],
    ein: [],
    employeeName: [],
    shiftStartPunctuality: [],
    status: [],
    schDatetimeInText: [],
    schDay: [],
    schDatetimeIn: [],
  });
  const [openState, setOpenState] = useState<Record<FilterKey, boolean>>({
    clientName: false,
    metroOneRegion: false,
    siteName: false,
    ein: false,
    employeeName: false,
    shiftStartPunctuality: false,
    status: false,
    schDatetimeInText: false,
    schDay: false,
    schDatetimeIn: false,
  });

  useEffect(() => {
    if (!rows || rows.length === 0) return;

    const computedInitial = FILTER_FIELDS.reduce<Record<FilterKey, string[]>>((acc, key) => {
      const options = Array.from(
        new Set(
          rows
            .map((row) => row[key as keyof TableauReport])
            .filter((value): value is string | number => value != null),
        ),
      ).map(String);
      acc[key] = ['(All)', ...options];
      return acc;
    }, {} as Record<FilterKey, string[]>);

    setInitialOptions(computedInitial);
    setValues((prev) => {
      const next: FilterValues = { ...prev } as FilterValues;
      let updated = false;
      FILTER_FIELDS.forEach((key) => {
        if (!prev[key] || prev[key].length === 0) {
          next[key] = [...computedInitial[key]];
          updated = true;
        }
      });
      return updated ? next : prev;
    });
  }, [rows, setInitialOptions, setValues]);

  useEffect(() => {
    const next = FILTER_FIELDS.reduce<FilterValues>((acc, key) => {
      acc[key] = [...(values[key] ?? [])];
      return acc;
    }, {} as FilterValues);
    setStagedValues(next);
  }, [values]);

  const defaultValues = useMemo(
    () => createDefaultFilterValues(initialOptions as Record<FilterKey, string[]>),
    [initialOptions],
  );

  const getDisplayValue = useCallback(
    (key: FilterKey) => {
      const options = getOptions(key).filter((option) => option !== '(All)');
      const selected = values[key] ?? [];
      const allSelected =
        options.length > 0 && options.every((option) => selected.includes(option));
      return selected.includes('(All)') || allSelected ? ['(All)', ...options] : selected;
    },
    [getOptions, values],
  );

  const computeSelection = useCallback(
    (key: FilterKey, selected: string[], current: string[]) => {
      const options = getOptions(key).filter((option) => option !== '(All)');
      if (!selected.includes('(All)') && current.includes('(All)')) {
        return [];
      }
      if (selected.includes('(All)')) {
        const allAlreadySelected = options.every((option) => current.includes(option));
        return allAlreadySelected ? [...options] : ['(All)', ...options];
      }

      const deduped = Array.from(new Set(selected.filter(Boolean)));
      const allSelected = options.length > 0 && options.every((option) => deduped.includes(option));
      return allSelected ? ['(All)', ...options] : deduped;
    },
    [getOptions],
  );

  const handleStageSelect = useCallback(
    (key: FilterKey, selected: string[]) => {
      setStagedValues((prev) => {
        const current = prev[key] ?? [];
        const nextSelection = computeSelection(key, selected, current);
        return { ...prev, [key]: nextSelection };
      });
    },
    [computeSelection],
  );

  const handleOpenChange = useCallback(
    (key: FilterKey, next: boolean) => {
      setOpenState((prev) => ({ ...prev, [key]: next }));
      if (next) {
        setStagedValues((prev) => ({ ...prev, [key]: [...(values[key] ?? [])] }));
      }
    },
    [values],
  );

  const handleApply = useCallback(
    (key: FilterKey) => {
      const staged = stagedValues[key] ?? [];
      setValues((prev) => ({ ...prev, [key]: [...staged] }));
      clearInteractiveKey(key);
      setOpenState((prev) => ({ ...prev, [key]: false }));
    },
    [stagedValues, setValues, clearInteractiveKey],
  );

  const arrayEqual = useCallback((a: string[] | undefined, b: string[] | undefined) => {
    if (!a || !b) return false;
    if (a.length !== b.length) return false;
    return a.every((value, index) => value === b[index]);
  }, []);

  const isClearedState = useMemo(
    () => FILTER_FIELDS.every((key) => arrayEqual(values[key], defaultValues[key])),
    [arrayEqual, defaultValues, values],
  );

  const handleClear = useCallback(() => {
    const defaults = createDefaultFilterValues(initialOptions as Record<FilterKey, string[]>);
    setValues(defaults);
    setStagedValues(
      FILTER_FIELDS.reduce<FilterValues>((acc, key) => {
        acc[key] = [...(defaults[key] ?? [])];
        return acc;
      }, {} as FilterValues),
    );
    clearAllInteractive();
  }, [initialOptions, setValues, clearAllInteractive]);

  const filterConfig = useMemo<Array<{ key: FilterKey; label: string; id: string }>>(() => {
    const baseConfig: Array<{ key: FilterKey; label: string; id: string }> = [
      { key: 'metroOneRegion', label: FILTER_LABELS.metroOneRegion, id: 'metro-region' },
      { key: 'siteName', label: FILTER_LABELS.siteName, id: 'site-name' },
      { key: 'ein', label: FILTER_LABELS.ein, id: 'ein' },
      { key: 'employeeName', label: FILTER_LABELS.employeeName, id: 'employee' },
      {
        key: 'shiftStartPunctuality',
        label: FILTER_LABELS.shiftStartPunctuality,
        id: 'punctuality',
      },
      { key: 'status', label: FILTER_LABELS.status, id: 'status' },
      { key: 'schDay', label: FILTER_LABELS.schDay, id: 'day' },
      { key: 'schDatetimeInText', label: FILTER_LABELS.schDatetimeInText, id: 'datetime' },
    ];

    if (customerName === 'allCustomers') {
      return [
        { key: 'clientName', label: FILTER_LABELS.clientName, id: 'client' },
        ...baseConfig,
      ];
    }

    return baseConfig;
  }, [customerName]);

  const maskOption = useCallback(
    (key: FilterKey, option: string) => {
      if (!isDemo) return option;
      if (!MASKABLE_FIELDS.includes(key)) return option;
      return maskString(option) ?? option;
    },
    [isDemo],
  );

  const hasInitialOptions = useMemo(
    () => FILTER_FIELDS.some((key) => initialOptions[key]?.length),
    [initialOptions],
  );

  const pageId = 'dashboard/m1/ontime';
  const itemId = customerName === 'allCustomers' ? 'allCustomers' : clientName;
  const storageKey = useMemo(() => `${pageId}:${itemId}:filters`, [itemId]);

  useEffect(() => {
    if (!hasInitialOptions || hasRestoredFromStorage.current) return;
    if (typeof window === 'undefined') return;

    hasRestoredFromStorage.current = true;

    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as Partial<Record<FilterKey, string[]>>;
      const sanitized = FILTER_FIELDS.reduce<FilterValues>((acc, key) => {
        const options = initialOptions[key] ?? [];
        const realOptions = options.filter((option) => option !== '(All)');
        const stored = Array.isArray(parsed?.[key]) ? (parsed[key] as string[]) : [];

        if (stored.includes('(All)')) {
          acc[key] = options.length > 0 ? ['(All)', ...realOptions] : [];
        } else if (stored.length > 0) {
          const unique = Array.from(new Set(stored.filter((value) => realOptions.includes(value))));
          if (unique.length === 0) {
            acc[key] = [...(options ?? [])];
          } else {
            const allSelected = realOptions.length > 0 && realOptions.every((option) => unique.includes(option));
            acc[key] = allSelected ? ['(All)', ...realOptions] : unique;
          }
        } else {
          acc[key] = [...(options ?? [])];
        }
        return acc;
      }, createDefaultFilterValues(initialOptions as Record<FilterKey, string[]>));

      clearAllInteractive();
      setValues(sanitized);
    } catch (error) {
      console.error('Failed to restore saved filters', error);
    }
  }, [hasInitialOptions, initialOptions, storageKey, setValues, clearAllInteractive]);

  useEffect(() => {
    if (!hasInitialOptions) return;
    if (typeof window === 'undefined') return;
    if (!hasRestoredFromStorage.current) return;

    const payload = FILTER_FIELDS.reduce<Record<FilterKey, string[]>>((acc, key) => {
      acc[key] = [...(values[key] ?? [])];
      return acc;
    }, {} as FilterValues);

    window.localStorage.setItem(storageKey, JSON.stringify(payload));
  }, [values, storageKey, hasInitialOptions]);

  const applyImmediateView = useCallback(
    (payload?: SavedSearchPayload<TableauReport>) => {
      const nextValues = filtersToValues(
        (payload?.filters as Filters<TableauReport> | undefined) ?? [],
        initialOptions as Record<FilterKey, string[]>,
      );
      clearAllInteractive();
      setValues(nextValues);

      const custom = (payload?.custom ?? {}) as SavedViewCustomState;
      if (custom.chartType) setChartType(custom.chartType);
      if (custom.sortBy) setSortBy(custom.sortBy);
      if (custom.categoryKey) setCategoryKey(custom.categoryKey);
    },
    [initialOptions, setValues, setChartType, setSortBy, setCategoryKey, clearAllInteractive],
  );

  const applySavedView = useCallback(
    (payload?: SavedSearchPayload<TableauReport>) => {
      if (!hasInitialOptions) {
        pendingView.current = payload;
        return;
      }
      applyImmediateView(payload);
    },
    [applyImmediateView, hasInitialOptions],
  );

  useEffect(() => {
    if (pendingView.current && hasInitialOptions) {
      applyImmediateView(pendingView.current);
      pendingView.current = undefined;
    }
  }, [applyImmediateView, hasInitialOptions]);

  const updatePayload = useCallback(
    (payload: SavedSearchPayload<TableauReport>): SavedSearchPayload<TableauReport> => {
      const filters = valuesToFilters(values);
      return {
        ...payload,
        filters: filters.length > 0 ? (filters as Filters<TableauReport>) : undefined,
        custom: {
          ...(payload.custom ?? {}),
          chartType,
          sortBy,
          categoryKey,
        },
      };
    },
    [values, chartType, sortBy, categoryKey],
  );

  const filterSummary = useMemo(() => {
    return (
      <div className="space-y-2 p-3 text-xs">
        {filterConfig.map(({ key, label }) => {
          const selections = getDisplayValue(key).filter((option) => option !== '(All)');
          const displaySelections = selections.map((option) => maskOption(key, option));
          return (
            <div key={`summary-${key}`}>
              <div className="font-medium">{label}</div>
              <div className="text-muted-foreground">
                {displaySelections.length > 0 ? displaySelections.join(', ') : 'All'}
              </div>
            </div>
          );
        })}
      </div>
    );
  }, [filterConfig, getDisplayValue, maskOption]);

  const personalizationTabs = useMemo<PersonalizationTab[]>(() => {
    return [
      {
        key: 'filters',
        label: 'Filters',
        tabContent: filterSummary,
        onSelectView: (payload) => {
          applySavedView(payload as SavedSearchPayload<TableauReport> | undefined);
        },
        updatePayload: (payload) =>
          updatePayload(payload as SavedSearchPayload<TableauReport>) as SavedSearchPayload<unknown>,
      },
    ];
  }, [applySavedView, filterSummary, updatePayload]);

  return (
    <div className="space-y-4 p-2">
      <div className="flex items-end gap-2">
        <div
          className={`grid flex-1 ${customerName === 'allCustomers' ? 'grid-cols-9' : 'grid-cols-8'} gap-2`}
        >
          {filterConfig.map(({ key, label, id }) => {
            const isOpen = openState[key];
            const stagedSelection = stagedValues[key] ?? [];
            const appliedSelection = values[key] ?? [];
            const pendingChanges = !arrayEqual(stagedSelection, appliedSelection);
            const displayValue = isOpen ? stagedSelection : getDisplayValue(key);

            return (
              <div key={key} className="space-y-1">
                <label htmlFor={id} className="primary-foreground block text-center font-bold text-xs">
                  {label}
                </label>
                <MultiCombobox
                  id={id}
                  value={displayValue}
                  onSelect={(val) => handleStageSelect(key, val)}
                  options={getOptions(key)}
                  getLabel={(option) => maskOption(key, option)}
                  getValue={(option) => option}
                  placeholder={`Select ${label.toLowerCase()}`}
                  isLoading={isLoading}
                  className="w-full text-xs"
                  disableSortByLabel={key === 'schDatetimeInText' || key === 'schDay'}
                  open={isOpen}
                  onOpenChange={(next) => handleOpenChange(key, next)}
                  topContent={
                    <div className="flex justify-end bg-popover px-2 py-1">
                      <Button
                        type="button"
                        size="sm"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          handleApply(key);
                        }}
                        disabled={!pendingChanges}
                      >
                        Apply
                      </Button>
                    </div>
                  }
                />
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleClear} disabled={isLoading || isClearedState} variant="secondary">
            Clear
          </Button>
          <Personalization
            pageId={pageId}
            itemId={itemId}
            tabs={personalizationTabs}
            className="h-8 w-8"
          />
        </div>
      </div>
    </div>
  );
}
