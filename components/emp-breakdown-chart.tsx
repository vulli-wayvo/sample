'use client';

import { PieChart, Pie, Cell, Label } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import NoDataFound from '@/components/core/common/NoDataFound';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { ShiftMetric } from './metric';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFilter, type FilterKey, type FilterValues } from '../hooks/use-context';
import { maskDigits } from '@/components/core/utils/demoMask';
import { applyFilterValues, cloneFilterValues, createDefaultFilterValues } from '../utils/filter-helpers';

const CHART_CONFIG = {} satisfies ChartConfig;

const LABEL_TO_PUNCTUALITY: Record<string, string> = {
  'On-Time': 'On-Time',
  Late: 'Late',
  Early: 'Early',
  'Missed In Punch': 'Missed In Punch',
  'Unconfirmed Shifts': 'Unconfirmed Shifts',
  'Shifts Yet to Start': 'Shifts Yet to Start',
  'Currently Absent': 'Currently Absent',
};

export default function ShiftStartPunctualityChart({
  data,
  allRows,
  clientName: _clientName,
  isDemo,
}: {
  data: TableauReport[];
  allRows: TableauReport[];
  clientName: string;
  isDemo?: boolean;
}) {
  const [selectedCell, setSelectedCell] = useState<string | null>(null);
  const [isPieMode, setIsPieMode] = useState<boolean>(false);
  const { setValue, setValues, initialOptions, values, interactiveFilters, setInteractiveValue, clearInteractiveKey } =
    useFilter();
  const baselineRef = useRef<FilterValues | null>(null);

  const punctualitySelections = (values.shiftStartPunctuality ?? []).filter((value) => value && value !== '(All)');
  const interactivePunctualitySelection = interactiveFilters.shiftStartPunctuality;
  const interactiveActive = Boolean(interactivePunctualitySelection?.length);

  const rowsForChart = interactiveActive
    ? applyFilterValues(allRows && allRows.length > 0 ? allRows : data, values, {
        exclude: ['shiftStartPunctuality'] as FilterKey[],
      })
    : data;

  const statusCounts = rowsForChart.reduce(
    (acc, row) => {
      const status = row.shiftStartPunctuality;
      if (status) {
        acc[status] = (acc[status] || 0) + 1;
      }
      return acc;
    },
    {} as Record<string, number>,
  );
  let activeCounts = 0;
  let inactiveCounts = 0;
  const activeCount = rowsForChart.reduce((_acc, row) => {
    const status = row.status;
    if (status === 'Yes') {
      activeCounts++;
    }
    return activeCounts || 0;
  }, {} as number);

  const inactiveCount = rowsForChart.reduce((_acc, row) => {
    const status = row.status;
    if (status === 'No') {
      inactiveCounts++;
    }
    return inactiveCounts || 0;
  }, {} as number);

  const chartData = [
    { name: 'On-Time', value: statusCounts['On-Time'] || 0, color: '#4DB6ff' },
    { name: 'Late', value: statusCounts.Late || 0, color: '#FF6B6B' },
    { name: 'Early', value: statusCounts.Early || 0, color: '#B388FF' },
    { name: 'Missed In Punch', value: statusCounts['Missed In Punch'] || 0, color: '#1DE9B6' },
    { name: 'Unconfirmed Shifts', value: statusCounts['Unconfirmed Shifts'] || 0, color: '#FFB74D' },
    { name: 'Shifts Yet to Start', value: statusCounts['Shifts Yet to Start'] || 0, color: '#FFD54F' },
    { name: 'Currently Absent', value: statusCounts['Currently Absent'] || 0, color: '#81C784' },
  ].filter((item) => item.value >= 0);

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  const ensureBaseline = useCallback(() => {
    if (!baselineRef.current) {
      baselineRef.current = cloneFilterValues(values);
    }
  }, [values]);

  const restoreBaseline = useCallback(() => {
    if (baselineRef.current) {
      const snapshot = cloneFilterValues(baselineRef.current);
      setValues(snapshot);
    } else {
      const cleared = createDefaultFilterValues(initialOptions as Record<FilterKey, string[]>);
      setValues(cleared as FilterValues);
    }
    baselineRef.current = null;
    clearInteractiveKey('shiftStartPunctuality');
  }, [clearInteractiveKey, initialOptions, setValues]);

  const applySelection = useCallback((label: string) => {
    const punctuality = LABEL_TO_PUNCTUALITY[label];
    if (!punctuality) return;

    const isDeselection =
      selectedCell === label &&
      punctualitySelections.length === 1 &&
      punctualitySelections[0] === punctuality;

    if (isDeselection) {
      setIsPieMode(false);
      setSelectedCell(null);
      restoreBaseline();
      return;
    }

    ensureBaseline();
    setIsPieMode(true);
    setSelectedCell(label);
    setValue('shiftStartPunctuality', [punctuality]);
    setInteractiveValue('shiftStartPunctuality', [punctuality]);
  }, [
    ensureBaseline,
    punctualitySelections,
    restoreBaseline,
    selectedCell,
    setInteractiveValue,
    setValue,
  ]);

  const handleCellClick = useCallback((entry: any) => {
    const cellName = entry.name as string;
    applySelection(cellName);
  }, [applySelection]);

  useEffect(() => {
    if (punctualitySelections.length === 1) {
      setSelectedCell(punctualitySelections[0]);
      setIsPieMode(true);
      return;
    }

    if (punctualitySelections.length === 0) {
      setSelectedCell(null);
      setIsPieMode(false);
    }
  }, [punctualitySelections]);

  useEffect(() => {
    if (!interactiveActive) {
      baselineRef.current = null;
      return;
    }
    const current = values.shiftStartPunctuality ?? [];
    if (current.length === 0 || current.includes('(All)')) {
      clearInteractiveKey('shiftStartPunctuality');
    }
  }, [interactiveActive, values.shiftStartPunctuality, clearInteractiveKey]);

  const getCellColor = (item: any) => {
    if (!isPieMode) {
      return item.color;
    } else {
      if (selectedCell === item.name) {
        return item.color;
      } else {
        return `${item.color}40`;
      }
    }
  };

  const getCellStroke = (item: any) => {
    if (isPieMode && selectedCell === item.name) {
      return '#000000';
    }
    return 'none';
  };

  const getCellStrokeWidth = (item: any) => {
    if (isPieMode && selectedCell === item.name) {
      return 2;
    }
    return 0;
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Employee Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="flex w-full flex-col gap-4">
        {chartData.length > 0 ? (
          <ChartContainer config={CHART_CONFIG} className="h-96 w-full">
            <PieChart margin={{ top: 30, right: 0, left: 0, bottom: 30 }}>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent valueFormatter={(value) => `${((value / total) * 100).toFixed(2)}%`} />}
              />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={isPieMode ? 0 : 80}
                outerRadius={100}
                labelLine={false}
                isAnimationActive={false}
                paddingAngle={0}
                onClick={handleCellClick}
                style={{ cursor: 'pointer' }}
              >
                {!isPieMode && (
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                        const { cx, cy } = viewBox;

                        const active = activeCount;
                        const inactive = inactiveCount;

                        return (
                          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="var(--foreground)">
                            <tspan x={cx} dy="-1.2em" fontSize="20">
                              {isDemo ? maskDigits(total.toLocaleString()) : total.toLocaleString()}
                            </tspan>
                            <tspan x={cx} dy="1.2em" fontSize="12">
                              Total Shifts
                            </tspan>
                            <tspan x={cx} dy="1.5em" fontSize="12">
                              {isDemo ? maskDigits(active.toLocaleString()) : active.toLocaleString()} Active Shifts
                            </tspan>
                            <tspan x={cx} dy="1.2em" fontSize="12">
                              {isDemo ? maskDigits(inactive.toLocaleString()) : inactive.toLocaleString()} Inactive
                              Shifts
                            </tspan>
                          </text>
                        );
                      }
                      return null;
                    }}
                  />
                )}
                {chartData.map((entry) => (
                  <Cell
                    key={`cell-${entry.name}`}
                    fill={getCellColor(entry)}
                    stroke={getCellStroke(entry)}
                    strokeWidth={getCellStrokeWidth(entry)}
                    style={{ cursor: 'pointer' }}
                  />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        ) : (
          <NoDataFound />
        )}
        <div className="grid gap-3">
          {chartData.map((item) => {
            const handleClick = () => {
              applySelection(item.name);
            };

            return (
              <div
                key={item.name}
                style={{
                  opacity: !isPieMode || selectedCell === item.name ? 1 : 0.5,
                  transition: 'opacity 0.2s ease-in-out',
                }}
              >
                <ShiftMetric
                  label={item.name}
                  value={item.value}
                  colorClassName={item.color}
                  onClick={item.value > 0 ? handleClick : undefined}
                  isDemo={isDemo}
                />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
