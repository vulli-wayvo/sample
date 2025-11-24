/** biome-ignore-all lint/a11y/noStaticElementInteractions: actions for click on cards */
'use client';

import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeader } from '@/components/ui/table';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilter } from '../hooks/use-context';
import { maskString } from '@/components/core/utils/demoMask';


const PUNCTUALITY_COLORS: Record<string, string> = {
  'On-Time': '#4DB6ff',
  Late: '#FF6B6B',
  Early: '#B388FF',
  'Missed In Punch': '#1DE9B6',
  'Unconfirmed Shifts': '#FFB74D',
  'Shifts Yet to Start': '#FFD54F',
  'Currently Absent': '#81C784',
};

export default function HoursTable({
  rows,
  clientName: _clientName,
  isDemo,
}: {
  rows: TableauReport[];
  clientName: string;
  isDemo?: boolean;
}) {
  const { setValue } = useFilter();

  const keys = [
    'clientName',
    'metroOneRegion',
    'siteName',
    'ein',
    'employeeName',
    'shiftStartPunctuality',
    'schDatetimeIn',
    'schDatetimeInText',
    'status',
    'schDay',
  ] as const;
  type FilterKey = (typeof keys)[number];

  const handleClick = (key: FilterKey, value: string | undefined | null) => {
    if (!value) return;
    setValue(key, [value]);
  };

  const handlePostClick = (row: TableauReport) => {
    const employee = row.employeeName ?? undefined;
    const site = row.siteName ?? undefined;
    const shiftStartPunctuality = row.shiftStartPunctuality ?? undefined;

    if (employee) {
      setValue('employeeName', [employee]);
    }
    if (site) {
      setValue('siteName', [site]);
    }
    if (shiftStartPunctuality) {
      setValue('shiftStartPunctuality', [shiftStartPunctuality]);
    }
  };

  const rowKey = (row: TableauReport, index: number) => {
    const id = `${row.clientName ?? ''}-${row.siteName ?? ''}-${row.employeeName ?? ''}-${row.schDatetimeIn ?? ''}-${index}`;
    return id;
  };

  // Build timeline scale (min → max time across scheduled + actuals)
  const allTimes = rows
    .flatMap((row) => [
      row.schDatetimeIn ? new Date(row.schDatetimeIn).getTime() : null,
      row.schDatetimeOut ? new Date(row.schDatetimeOut).getTime() : null,
      row.actDatetimeIn ? new Date(row.actDatetimeIn).getTime() : null,
      row.actDatetimeCalc ? new Date(row.actDatetimeCalc).getTime() : null,
    ])
    .filter(Boolean) as number[];

  const minTime = allTimes.length > 0 ? Math.min(...allTimes) : 0;
  const maxTime = allTimes.length > 0 ? Math.max(...allTimes) : 0;
  const totalRange = maxTime - minTime;

  const getBarStyle = (start?: string | null, end?: string | null, color?: string, bordered = false) => {
    if (!start || !end) return {};
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    if (Number.isNaN(startTime) || Number.isNaN(endTime)) return {};

    const leftPct = ((startTime - minTime) / totalRange) * 100;
    const widthPct = ((endTime - startTime) / totalRange) * 100;

    return {
      position: 'absolute' as const,
      left: `${leftPct}%`,
      width: `${widthPct}%`,
      height: '100%',
      backgroundColor: bordered ? 'transparent' : color || '#4DB6FF',
      border: bordered ? '2px solid' : 'none',
      color: 'var(--primary)',
      borderRadius: '2px',
    };
  };
  const formatTime = (date: Date | null) => {
    if (!date) return '';
    return date
      .toLocaleString('en-US', {
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'UTC',
      })
      .replace(',', ''); // e.g. "Sun 12:00 AM"
  };

  // Generate tick marks (every day at midnight)
  const getTicks = () => {
    const ticks: number[] = [];
    if (!minTime || !maxTime) return ticks;

    const oneDay = 24 * 60 * 60 * 1000;
    let current = new Date(minTime);
    //current.setHours(0, 0, 0, 0); // start of first day
    if (maxTime - oneDay < minTime) {
      ticks.push(current.getTime());
    }
    while (current.getTime() <= maxTime - oneDay) {
      ticks.push(current.getTime());
      current = new Date(current.getTime() + oneDay);
    }
    ticks.push(maxTime); // ensure last tick at end time
    return ticks;
  };

  const ticks = getTicks();

  return (
    <Card className="overflow-x-hidden">
      <CardHeader>
        <CardTitle>Scheduled vs Actual Hours</CardTitle>
      </CardHeader>

      <div className="p-2">
        <Table className="w-full border">
          <TableHeader className="bg-accent">
            <TableRow>
              <TableHead className="text-left">Employee Name</TableHead>
              <TableHead className="text-left">Post</TableHead>
              <TableHead className="text-left">Site</TableHead>
              <TableHead className="text-left">Time Zone</TableHead>
              <TableHead className="w-96 text-center">Hours</TableHead>
            </TableRow>
          </TableHeader>
        </Table>

        <div className="max-h-[200px] overflow-y-auto">
          <Table className="w-full border-t-0">
            <TableBody>
              {rows.map((row, idx) => {
                const schInTime = row.schDatetimeIn ? new Date(row.schDatetimeIn) : null;
                const schOutTime = row.schDatetimeOut ? new Date(row.schDatetimeOut) : null;
                const actInTime = row.actDatetimeIn ? new Date(row.actDatetimeIn) : null;
                const actOutTime = row.actDatetimeOut ? new Date(row.actDatetimeOut) : null;
                const elapsedMinutes = row.elapsedMinutes;
                const remainingMinutes = row.timeRemainingMinutes;
                const tooltipText = `Employee Name: ${isDemo ? maskString(row.employeeName ?? '') : (row.employeeName ?? '')}
Scheduled: ${schInTime ? schInTime.toLocaleTimeString([], { hour: '2-digit', hour12: true, minute: '2-digit', timeZone: 'UTC' }) : 'N/A'} - ${schOutTime ? schOutTime.toLocaleTimeString([], { hour: '2-digit', hour12: true, minute: '2-digit', timeZone: 'UTC' }) : 'N/A'}
Actual Time In: ${actInTime ? actInTime.toLocaleTimeString([], { hour: '2-digit', hour12: true, minute: '2-digit', timeZone: 'UTC' }) : 'N/A'}
Actual Time Out: ${actOutTime ? actOutTime.toLocaleTimeString([], { hour: '2-digit', hour12: true, minute: '2-digit', timeZone: 'UTC' }) : 'N/A'}
${elapsedMinutes ? `Time Elapsed: ${elapsedMinutes}` : ''}${elapsedMinutes && remainingMinutes ? '\n' : ''}${remainingMinutes ? `Time Remaining: ${remainingMinutes}` : ''}`;

                return (
                  <TableRow key={rowKey(row, idx)}>
                    <TableCell
                      className="cursor-pointer text-left hover:underline"
                      onClick={() => handleClick('employeeName', row.employeeName)}
                    >
                      {isDemo ? maskString(row.employeeName ?? '') : (row.employeeName ?? '')}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer text-left hover:underline"
                      onClick={() => handlePostClick(row)}
                    >
                      {isDemo
                        ? maskString(row.costCenterFullPath?.split('/').pop() ?? '')
                        : (row.costCenterFullPath?.split('/').pop() ?? '')}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer text-left hover:underline"
                      onClick={() => handleClick('siteName', row.siteName)}
                    >
                      {isDemo ? maskString(row.siteName ?? '') : (row.siteName ?? '')}
                    </TableCell>
                    <TableCell className="text-left">
                      {isDemo ? maskString(row.timeZoneDesc ?? '') : (row.timeZoneDesc ?? '')}
                    </TableCell>
                    <TableCell className="w-96 border-l text-center">
                      <div className="relative h-4 w-full rounded">
                        {/* Scheduled (border only) */}
                        <div
                          style={getBarStyle(row.schDatetimeIn, row.schDatetimeOut, undefined, true)}
                          title={tooltipText}
                          onClick={() => handlePostClick(row)}
                        />
                        {/* Actual (filled) */}
                        <div
                          style={getBarStyle(
                            row.actDatetimeIn,
                            row.actDatetimeCalc,
                            PUNCTUALITY_COLORS[row.shiftStartPunctuality || ''] || '#4DB6FF',
                          )}
                          title={tooltipText}
                          onClick={() => handlePostClick(row)}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Timeline axis with ticks */}
        {minTime && maxTime && (
          <div className="mb-3 flex justify-end">
            <div className="relative mr-2 w-96">
              {ticks.map((tick) => {
                const pct = ((tick - minTime) / totalRange) * 100;
                return (
                  <div key={tick} className="absolute top-0 h-6 w-px bg-primary" style={{ left: `${pct}%` }}>
                    <div className="-translate-x-2/2 absolute top-full mt-1 whitespace-nowrap text-left text-foreground text-xs">
                      {formatTime(new Date(tick))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
