import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';

import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilter, type FilterKey, type FilterValues } from '../hooks/use-context';
import { TimelineTooltip } from './timeline-tooltip';
import { applyFilterValues, cloneFilterValues } from '../utils/filter-helpers';

const STATUS_COLOR_MAP: Record<string, string> = {
  'On-Time': '#4DB6ff',
  Late: '#FF6B6B',
  Early: '#B388FF',
  'Missed In Punch': '#1DE9B6',
  'Unconfirmed Shifts': '#FFB74D',
  'Shifts Yet to Start': '#FFD54F',
  'Currently Absent': '#81C784',
};

const CustomDot = (props: any) => {
  const { cx, cy, payload, onClick } = props;
  const baseColor = payload?.color || '#ccc';
  const dimmed = payload?.dimmed;
  const opacity = dimmed ? 0.25 : 1;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: <on click>
    <g onClick={() => onClick?.(payload)} className="cursor-pointer">
      <circle
        cx={cx}
        cy={cy}
        r={10}
        fill={baseColor}
        stroke={baseColor}
        strokeWidth={2}
        fillOpacity={opacity}
        strokeOpacity={dimmed ? 0.4 : 1}
      />
    </g>
  );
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
  const { setValue, setValues, values, interactiveFilters, setInteractiveValue, clearInteractiveKey } = useFilter();
  const baselineRef = useRef<FilterValues | null>(null);

  const highlightValues = useMemo(
    () => (values.schDatetimeInText ?? []).filter((value) => value && value !== '(All)'),
    [values.schDatetimeInText],
  );

  const highlightSet = useMemo(() => new Set(highlightValues), [highlightValues]);
  const highlightActive = highlightSet.size > 0;

  const interactiveActive = Boolean(interactiveFilters.schDatetimeInText?.length);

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
      setValue('schDatetimeInText', []);
    }
    baselineRef.current = null;
    clearInteractiveKey('schDatetimeInText');
  }, [clearInteractiveKey, setValue, setValues]);

  useEffect(() => {
    const current = values.schDatetimeInText ?? [];
    if (current.length === 0 || current.includes('(All)')) {
      if (interactiveFilters.schDatetimeInText) {
        clearInteractiveKey('schDatetimeInText');
      }
    }
  }, [values.schDatetimeInText, interactiveFilters.schDatetimeInText, clearInteractiveKey]);

  useEffect(() => {
    if (!interactiveActive) {
      baselineRef.current = null;
    }
  }, [interactiveActive]);

  const rowsForChart = useMemo(() => {
    if (interactiveActive) {
      const source = allRows && allRows.length > 0 ? allRows : data;
      return applyFilterValues(source, values, { exclude: ['schDatetimeInText'] as FilterKey[] });
    }
    return data;
  }, [interactiveActive, allRows, data, values]);

  const handlePostClick = useCallback((row: TableauReport) => {
    const schDatetimeInText = row.schDatetimeInText ?? undefined;

    if (!schDatetimeInText) return;

    const matchesExisting =
      highlightValues.length === 1 && highlightValues[0] === schDatetimeInText;

    if (matchesExisting) {
      restoreBaseline();
      return;
    }

    ensureBaseline();
    setValue('schDatetimeInText', [schDatetimeInText]);
    setInteractiveValue('schDatetimeInText', [schDatetimeInText]);
  }, [ensureBaseline, highlightValues, restoreBaseline, setInteractiveValue, setValue]);

  const chartData = useMemo(() => {
    return rowsForChart.map((row) => {
      const schDatetimeIn = row.schDatetimeIn || '';
      const shiftStartPunctuality = row.shiftStartPunctuality || '';
      const employeeName = row.employeeName || '';
      const siteName = row.siteName || '';
      const schDatetimeInText = row.schDatetimeInText || '';

      const rawRow: TableauReport = {
        ...row,
        schDatetimeIn: row.schDatetimeIn || null,
      };

      return {
        x: new Date(schDatetimeIn).getTime(),
        y: 0,
        status: shiftStartPunctuality,
        name: employeeName,
        site: siteName,
        color: STATUS_COLOR_MAP[shiftStartPunctuality] || '#ccc',
        schDatetimeInText,
        dimmed: highlightActive && !highlightSet.has(schDatetimeInText),
        rawRow,
      };
    });
  }, [rowsForChart, highlightActive, highlightSet]);

  const xDomain = useMemo(() => {
    if (chartData.length === 0) return [0, 0];
    const timestamps = chartData.map((d) => d.x);
    return [Math.min(...timestamps), Math.max(...timestamps)];
  }, [chartData]);

  return (
    <Card className="h-[200px] w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Shift Timeline</CardTitle>
          <CardDescription>
            -Who's coming in today? <b>When </b>and <b>Where </b>-
            <i>Hover over the Timeline to see Employee Level Detail, Click to view pull-out table</i>
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 50, bottom: 52, left: 62 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} horizontal={false} />
            <XAxis
              type="number"
              dataKey="x"
              domain={xDomain}
              tickFormatter={(ts) =>
                new Date(ts).toLocaleString(undefined, {
                  weekday: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                  timeZone: 'UTC',
                })
              }
              tickLine={false}
              axisLine={false}
              angle={-35}
              textAnchor="end"
              height={5}
              tick={{ fontSize: 11, fill: 'var(--foreground)' }}
            />

            <YAxis type="number" dataKey="y" hide domain={[-1, 1]} axisLine={false} tickLine={false} />
            <ReferenceLine y={0} stroke="#e5e7eb" />
            <Tooltip
              cursor={{ strokeDasharray: '8 8' }}
              wrapperStyle={{ zIndex: 2, pointerEvents: 'none' }}
              position={{ x: 0, y: 40 }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;

                const typedPayload = payload.map((p) => ({
                  payload: p.payload?.rawRow as TableauReport,
                }));

                return (
                  <TimelineTooltip
                    active={active}
                    payload={typedPayload}
                    data={rowsForChart as unknown as TableauReport[]}
                    isDemo={isDemo}
                  />
                );
              }}
            />
            <Scatter
              name="Shifts"
              data={chartData}
              shape={<CustomDot onClick={(row: any) => handlePostClick(row.rawRow)} />}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
