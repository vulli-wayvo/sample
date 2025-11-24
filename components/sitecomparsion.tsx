'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { useFilter, type FilterValues, type FilterKey } from '../hooks/use-context';
import { useCategoryKeyState, useChartTypeState, useSortByState } from './state';
import type { CategoryKey } from './types';
import { useSearchParams } from 'next/navigation';
import { maskDigits, maskString } from '@/components/core/utils/demoMask';
import { applyFilterValues, cloneFilterValues, createDefaultFilterValues } from '../utils/filter-helpers';

type AggregatedData = {
  category: string;
  absent: number;
  early: number;
  late: number;
  missedPunch: number;
  OnTime: number;
  unconfirmed: number;
  yetToStart: number;
};

type SortKey = Exclude<keyof AggregatedData, 'category'>;

const COLORS: Record<SortKey, string> = {
  absent: '#81C784',
  early: '#B388FF',
  late: '#FF6B6B',
  missedPunch: '#1DE9B6',
  OnTime: '#4DB6ff',
  yetToStart: '#FFD54F',
  unconfirmed: '#FFB74D',
};

const PUNCTUALITY_LABEL: Record<SortKey, string> = {
  OnTime: 'On-Time',
  early: 'Early',
  late: 'Late',
  missedPunch: 'Missed In Punch',
  absent: 'Currently Absent',
  yetToStart: 'Shifts Yet to Start',
  unconfirmed: 'Unconfirmed Shifts',
};

const SORT_KEY_BY_LABEL: Record<string, SortKey> = Object.entries(PUNCTUALITY_LABEL).reduce(
  (acc, [key, label]) => {
    acc[label] = key as SortKey;
    return acc;
  },
  {} as Record<string, SortKey>,
);

export default function SiteComparisonChart({
  reports = [],
  allReports = [],
  clientName: _clientName,
  displayName,
  isDemo,
}: {
  reports?: TableauReport[];
  allReports?: TableauReport[];
  clientName: string;
  displayName?: string;
  isDemo?: boolean;
}) {
  const searchParams = useSearchParams();
  const _displayClientName = searchParams.get('customerName') ?? displayName;
  const _dv = isDemo;

  // console.log(displayClientName, '-', isDemo);

  const [chartType, setChartType] = useChartTypeState();
  const [sortBy, setSortBy] = useSortByState();
  const [categoryKey, setCategoryKey] = useCategoryKeyState();
  const previousCategoryKey = useRef<CategoryKey | null>(null);
  const baselineRef = useRef<FilterValues | null>(null);
  const {
    setValue,
    setValues,
    initialOptions,
    values,
    interactiveFilters,
    setInteractiveValue,
    clearInteractiveKey,
  } = useFilter();

  const ensureBaseline = useCallback(() => {
    if (!baselineRef.current) {
      baselineRef.current = cloneFilterValues(values);
    }
  }, [values]);

  const restoreBaseline = useCallback(
    (categoryField: FilterKey) => {
      if (baselineRef.current) {
        const snapshot = cloneFilterValues(baselineRef.current);
        setValues(snapshot);
      } else {
        const cleared = createDefaultFilterValues(initialOptions as Record<FilterKey, string[]>);
        setValues(cleared as FilterValues);
      }
      baselineRef.current = null;
      clearInteractiveKey('shiftStartPunctuality');
      clearInteractiveKey(categoryField);
    },
    [clearInteractiveKey, initialOptions, setValues],
  );

  const punctualitySelections = useMemo(
    () => (values.shiftStartPunctuality ?? []).filter((value) => value && value !== '(All)'),
    [values.shiftStartPunctuality],
  );

  const categorySelections = useMemo(() => {
    const selections = values[categoryKey as FilterKey] ?? [];
    return selections.filter((value) => value && value !== '(All)');
  }, [values, categoryKey]);

  const interactivePunctualitySelection = interactiveFilters.shiftStartPunctuality;
  const interactiveCategorySelection = interactiveFilters[categoryKey as FilterKey];

  const punctualityInteractiveActive = Boolean(interactivePunctualitySelection?.length);
  const categoryInteractiveActive = Boolean(interactiveCategorySelection?.length);

  const rowsForChart = useMemo(() => {
    const base = allReports && allReports.length > 0 ? allReports : reports ?? [];
    const exclusions: FilterKey[] = [];

    if (punctualityInteractiveActive) {
      exclusions.push('shiftStartPunctuality');
    }

    if (categoryInteractiveActive) {
      exclusions.push(categoryKey as FilterKey);
    }

    if (exclusions.length === 0) {
      return reports ?? [];
    }

    return applyFilterValues(base, values, { exclude: exclusions });
  }, [
    allReports,
    reports,
    values,
    punctualityInteractiveActive,
    categoryInteractiveActive,
    categoryKey,
  ]);

  useEffect(() => {
    if (previousCategoryKey.current && previousCategoryKey.current !== categoryKey) {
      clearInteractiveKey(previousCategoryKey.current as FilterKey);
    }
    previousCategoryKey.current = categoryKey;
  }, [categoryKey, clearInteractiveKey]);

  useEffect(() => {
    if (!interactivePunctualitySelection || interactivePunctualitySelection.length === 0) return;
    const current = values.shiftStartPunctuality ?? [];
    if (current.length === 0 || current.includes('(All)')) {
      clearInteractiveKey('shiftStartPunctuality');
    }
  }, [values.shiftStartPunctuality, interactivePunctualitySelection, clearInteractiveKey]);

  useEffect(() => {
    if (!interactiveCategorySelection || interactiveCategorySelection.length === 0) return;
    const current = values[categoryKey as FilterKey] ?? [];
    if (current.length === 0 || current.includes('(All)')) {
      clearInteractiveKey(categoryKey as FilterKey);
    }
  }, [interactiveCategorySelection, values, categoryKey, clearInteractiveKey]);

  useEffect(() => {
    if (!punctualityInteractiveActive && !categoryInteractiveActive) {
      baselineRef.current = null;
    }
  }, [punctualityInteractiveActive, categoryInteractiveActive]);

  const aggregated = useMemo(() => {
    if (!rowsForChart || rowsForChart.length === 0) return [];

    const map = new Map<string, AggregatedData>();

    rowsForChart.forEach((r) => {
      const category = String(r[categoryKey] ?? 'Unknown');

      let agg = map.get(category);
      if (!agg) {
        agg = {
          category,
          absent: 0,
          early: 0,
          late: 0,
          missedPunch: 0,
          OnTime: 0,
          yetToStart: 0,
          unconfirmed: 0,
        };
        map.set(category, agg);
      }
      switch (r.shiftStartPunctuality) {
        case 'On-Time':
          agg.OnTime++;
          break;
        case 'Early':
          agg.early++;
          break;
        case 'Late':
          agg.late++;
          break;
        case 'Missed In Punch':
          agg.missedPunch++;
          break;
        case 'Currently Absent':
          agg.absent++;
          break;
        case 'Shifts Yet to Start':
          agg.yetToStart++;
          break;
        case 'Unconfirmed Shifts':
          agg.unconfirmed++;
          break;
        default:
          break;
      }
    });

    return Array.from(map.values());
  }, [rowsForChart, categoryKey]);

  const sortedData = useMemo(() => {
    const safeData = aggregated.map((d) => {
      const safe: AggregatedData = {
        category: d.category || 'Unknown',
        absent: Number.isFinite(Number(d.absent)) ? Number(d.absent) : 0,
        early: Number.isFinite(Number(d.early)) ? Number(d.early) : 0,
        late: Number.isFinite(Number(d.late)) ? Number(d.late) : 0,
        missedPunch: Number.isFinite(Number(d.missedPunch)) ? Number(d.missedPunch) : 0,
        OnTime: Number.isFinite(Number(d.OnTime)) ? Number(d.OnTime) : 0,
        yetToStart: Number.isFinite(Number(d.yetToStart)) ? Number(d.yetToStart) : 0,
        unconfirmed: Number.isFinite(Number(d.unconfirmed)) ? Number(d.unconfirmed) : 0,
      };
      return safe;
    });

    return [...safeData].sort((a, b) => (Number(b[sortBy]) || 0) - (Number(a[sortBy]) || 0));
  }, [aggregated, sortBy]);

  const keys = Object.keys(COLORS).filter((k) => k !== 'category') as SortKey[];

  const activeSortKeys = useMemo(() => {
    if (punctualitySelections.length === 0) {
      return new Set<SortKey>();
    }
    const selectedKeys = punctualitySelections
      .map((label) => SORT_KEY_BY_LABEL[label])
      .filter((key): key is SortKey => Boolean(key));
    return new Set<SortKey>(selectedKeys);
  }, [punctualitySelections]);

  const activeCategories = useMemo(() => new Set(categorySelections), [categorySelections]);

  const isCategoryHighlighted = useCallback(
    (category: string) => {
      if (activeCategories.size === 0) return true;
      return activeCategories.has(category);
    },
    [activeCategories],
  );

  const isBarHighlighted = useCallback(
    (category: string, sortKey: SortKey) => {
      const categoryMatches = isCategoryHighlighted(category);
      const sortMatches = activeSortKeys.size === 0 || activeSortKeys.has(sortKey);
      return categoryMatches && sortMatches;
    },
    [activeSortKeys, isCategoryHighlighted],
  );

  const globalMax = useMemo(() => {
    if (sortedData.length === 0) {
      return 0;
    }

    if (chartType === 'stacked') {
      const sums = sortedData.map((d) => keys.reduce((sum, k) => sum + (Number(d[k]) || 0), 0));
      return Math.max(...sums);
    } else {
      const flatValues = sortedData.flatMap((d) => keys.map((k) => Number(d[k]) || 0));
      return Math.max(...flatValues);
    }
  }, [sortedData, keys, chartType]);

  // TICKS — dynamic step (5 or 10), used in both the bar and bottom scale charts
  const xTicks = useMemo(() => {
    if (!globalMax || globalMax <= 0) return [];
    const step = globalMax > 100 ? 10 : 5;
    const max = Math.ceil(globalMax / step) * step;
    const ticks: number[] = [];
    for (let t = 0; t <= max; t += step) ticks.push(t);
    return ticks;
  }, [globalMax]);

  const handlePunctualityClick = (key: SortKey, data: any) => {
    const punctuality = PUNCTUALITY_LABEL[key];
    if (!punctuality) return;

    const categoryValue = data?.payload?.category as string | undefined;
    const normalizedCategory = categoryValue ?? '';

    const matchesExisting =
      punctualitySelections.length === 1 &&
      punctualitySelections[0] === punctuality &&
      (!normalizedCategory ||
        categorySelections.length === 0 ||
        (categorySelections.length === 1 && categorySelections[0] === normalizedCategory));

    if (matchesExisting) {
      restoreBaseline(categoryKey as FilterKey);
      return;
    }

    ensureBaseline();
    setValue('shiftStartPunctuality', [punctuality]);
    setInteractiveValue('shiftStartPunctuality', [punctuality]);

    if (categoryValue && (categoryKey === 'clientName' || categoryKey === 'siteName' || categoryKey === 'ein')) {
      setValue(categoryKey as FilterKey, [categoryValue]);
      setInteractiveValue(categoryKey as FilterKey, [categoryValue]);
    } else {
      clearInteractiveKey(categoryKey as FilterKey);
    }
  };

  const _handleCategoryClick = async (_category: string) => {
    if (categoryKey !== 'clientName') return;
  };

  return (
    <Card className="w-full gap-2">
      <CardHeader className="flex gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <CardTitle>Site Comparison</CardTitle>
            <CardDescription>
              -By <strong>Category</strong> and <strong>Total Officers</strong>
            </CardDescription>
          </div>
          <CardDescription className="text-xs">
            -<i>Click the view to filter the Scheduled vs Actual Hours Comparison</i>
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <div className="flex flex-col items-center gap-2">
            <span className="whitespace-nowrap font-medium text-xs">Chart Type</span>
            <Select value={chartType} onValueChange={setChartType}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Chart Type" />
              </SelectTrigger>
              <SelectContent className="">
                <SelectItem value="split">Split</SelectItem>
                <SelectItem value="stacked">Stacked</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="whitespace-nowrap font-medium text-xs">Site Comparison Category</span>
            <Select value={categoryKey} onValueChange={setCategoryKey}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Group By" />
              </SelectTrigger>
              <SelectContent className="">
                <SelectItem value="clientName">Summary</SelectItem>
                <SelectItem value="siteName">Site Name</SelectItem>
                <SelectItem value="ein">EIN</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="whitespace-nowrap font-medium text-xs">Sort By</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent className="">
                {keys.map((k) => (
                  <SelectItem key={`sort-${k}`} value={k}>
                    {PUNCTUALITY_LABEL[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      {chartType === 'split' ? (
        <CardContent className="flex max-h-[200px] flex-col">
          <div className="grid h-[40px] grid-cols-7 items-center border-b bg-accent font-medium text-sm">
            <div className="col-span-1 pl-2">
              {categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1)} / Shift Punctuality
            </div>

            <div className="col-span-6 flex justify-between px-2">
              {keys.map((k) => (
                <div key={`header-${k}`} className="flex-1 text-center">
                  {k.charAt(0).toUpperCase() + k.slice(1)}
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            {sortedData.map((d) => (
              <div key={`row-${d.category}`} className="grid h-[40px] grid-cols-7">
                <div className="col-span-1 flex items-center border-b text-sm">
                  {categoryKey === 'clientName' ? (
                    // <button
                    //   type="button"
                    //   className="block w-[80%] cursor-pointer truncate p-2 text-left hover:underline"
                    //   title={displayClientName}
                    //   onClick={() => handleCategoryClick(d.category)}
                    // >
                    //   {displayClientName}
                    // </button>
                    <span
                      className="block w-[80%] truncate p-2"
                      title={isDemo ? maskString(d.category ?? '') : (d.category ?? '')}
                    >
                      {isDemo ? maskString(d.category ?? '') : (d.category ?? '')}
                    </span>
                  ) : (
                    <span
                      className="block w-[80%] truncate p-2"
                      title={isDemo ? maskString(d.category ?? '') : (d.category ?? '')}
                    >
                      {isDemo ? maskString(d.category ?? '') : (d.category ?? '')}
                    </span>
                  )}
                </div>

                {/* measure area */}
                <div className="col-span-6 flex border-r border-l">
                  {keys.map((k) => (
                    <div key={`cell-${d.category}-${k}`} className="h-full w-full border-x border-b">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[d]}
                          layout="vertical"
                          margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
                          style={{ display: 'block' }}
                        >
                          <XAxis type="number" hide domain={[0, globalMax]} ticks={xTicks} allowDecimals={false} />
                          {/* remove left gutter to eliminate gap */}
                          <YAxis type="category" dataKey="category" hide width={0} tickLine={false} axisLine={false} />

                          <Tooltip
                            wrapperStyle={{ zIndex: 150, pointerEvents: 'none', width: '120%' }}
                            content={({ payload, active }) => {
                              if (active && payload && payload.length) {
                                const barNameRaw = payload[0].name;
                                if (typeof barNameRaw !== 'string') return null;

                                const displayName = barNameRaw.charAt(0).toUpperCase() + barNameRaw.slice(1);
                                const value = payload[0].value;
                                const barKey = barNameRaw as SortKey;
                                const color = COLORS[barKey] || 'black';

                                return (
                                  <div className="rounded border bg-background p-1 text-[10px] shadow">
                                    <div className="">{d.category}</div>
                                    <div className="flex items-center gap-2">
                                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                                      <span>
                                        &nbsp;{displayName}: {isDemo ? maskDigits(String(value)) : value}{' '}
                                        &nbsp;&nbsp;&nbsp;
                                      </span>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />

                          <Bar
                            dataKey={k}
                            fill={COLORS[k]}
                            barSize={16}
                            onClick={(data) => handlePunctualityClick(k, data)}
                            cursor="pointer"
                            opacity={isBarHighlighted(d.category, k) ? 1 : 0.25}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* bottom scale */}
          <div className="grid h-[40px] grid-cols-7 items-center border-t bg-accent font-medium text-sm">
            <div className="col-span-1" />
            <div className="col-span-6 flex border-l">
              {keys.map((k) => (
                <div className="w-full" key={`scale-${k}`}>
                  <ResponsiveContainer width="100%" height={40}>
                    <BarChart
                      data={sortedData}
                      layout="vertical"
                      margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
                      style={{ display: 'block' }}
                    >
                      <XAxis
                        type="number"
                        domain={[0, globalMax]}
                        ticks={xTicks}
                        allowDecimals={false}
                        tick={{ fontSize: 12 }}
                        tickMargin={0}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      ) : (
        <CardContent className="max-h-[200]">
          <div className="h-[160px] overflow-y-auto">
            {sortedData.map((d) => (
              <div
                key={`row2-${d.category}`}
                className={`grid h-[25%] grid-cols-6 ${
                  isCategoryHighlighted(d.category) ? '' : 'opacity-30'
                }`}
              >
                <div className="col-span-1 h-full items-center truncate border-b px-2 text-sm">
                  {categoryKey === 'clientName' ? (
                    // <button
                    //   type="button"
                    //   className="block w-full cursor-pointer truncate text-left hover:underline"
                    //   title={displayClientName}
                    //   onClick={() => handleCategoryClick(d.category)}
                    // >
                    //   {displayClientName}
                    // </button>
                    <span
                      title={isDemo ? maskString(d.category ?? '') : (d.category ?? '')}
                      className="block w-full truncate"
                    >
                      {isDemo ? maskString(d.category ?? '') : (d.category ?? '')}
                    </span>
                  ) : (
                    <span
                      title={isDemo ? maskString(d.category ?? '') : (d.category ?? '')}
                      className="block w-full truncate"
                    >
                      {isDemo ? maskString(d.category ?? '') : (d.category ?? '')}
                    </span>
                  )}
                </div>
                <div className="col-span-5 h-full items-center border-b border-l">
                  <ResponsiveContainer width="100%" height={40}>
                    <BarChart
                      data={[d]}
                      layout="vertical"
                      margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
                      style={{ display: 'block' }}
                    >
                      <XAxis type="number" hide domain={[0, globalMax]} />
                      {/* remove left gutter to eliminate gap */}
                      <YAxis type="category" dataKey="category" hide width={0} tickLine={false} axisLine={false} />
                      <Tooltip
                        cursor={false}
                        wrapperStyle={{ zIndex: 2, pointerEvents: 'none' }}
                        content={({ payload, active }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="grid max-h-[25%] grid-cols-7 rounded border bg-background p-2 text-[10px] leading-tight shadow">
                                <div className="col-span-7 truncate font-medium">{d.category}</div>
                                {payload.map((p, i) => {
                                  const barNameRaw = p.name;
                                  if (typeof barNameRaw !== 'string') return null;

                                  const displayName = barNameRaw.charAt(0).toUpperCase() + barNameRaw.slice(1);

                                  const barKey = barNameRaw as SortKey;
                                  const color = COLORS[barKey] || 'black';
                                  const value = p.value;

                                  return (
                                    <div key={`tt-${d.category}-${barKey}-${i}`} className="flex items-center truncate">
                                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                                      <span className="gap-1">
                                        &nbsp;{displayName}: {isDemo ? maskDigits(String(value)) : value}{' '}
                                        &nbsp;&nbsp;&nbsp;
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />

                      {keys.map((k) => { 
                        const value = d[k as keyof AggregatedData];
                        if (!Number.isFinite(Number(value))) return null;

                        return (
                          <Bar
                            key={`bar-${d.category}-${k}`}
                            dataKey={k}
                            fill={COLORS[k]}
                            stackId="a"
                            barSize={16}
                            onClick={(data) => handlePunctualityClick(k, data)}
                            cursor="pointer"
                            opacity={isBarHighlighted(d.category, k) ? 1 : 0.25}
                          />
                        );
                      })}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-6">
            <div className="col-span-1" />
            <div className="col-span-5">
              <ResponsiveContainer width="100%" height={40}>
                <BarChart
                  data={[{ value: globalMax }]}
                  layout="horizontal"
                  margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
                  style={{ display: 'block' }}
                >
                  <XAxis
                    type="number"
                    dataKey="value"
                    domain={[0, globalMax]}
                    tick={{ fontSize: 12 }}
                    tickMargin={0}
                    ticks={xTicks}
                    allowDecimals={false}
                    axisLine={true}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
