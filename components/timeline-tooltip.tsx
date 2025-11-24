import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { maskString } from '@/components/core/utils/demoMask';

const STATUS_COLOR_MAP: Record<string, string> = {
  'On-Time': '#4DB6ff',
  Late: '#FF6B6B',
  Early: '#B388FF',
  'Missed In Punch': '#1DE9B6',
  'Unconfirmed Shifts': '#FFB74D',
  'Shifts Yet to Start': '#FFD54F',
  'Currently Absent': '#81C784',
};

interface TimelineTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: TableauReport & {
      schDatetimeIn?: string | null;
      schDatetimeInText?: string | null;
    };
  }>;
  data: TableauReport[];
  isDemo?: boolean;
}

export function TimelineTooltip({ active, payload, data, isDemo }: TimelineTooltipProps) {
  if (!active || !payload?.[0]?.payload?.schDatetimeInText) return null;

  const hoveredItem = payload[0].payload as TableauReport;
  const matchingShifts = (data as TableauReport[]).filter(
    (item) => item.schDatetimeInText === hoveredItem.schDatetimeInText,
  );

  if (matchingShifts.length === 0) return null;

  return (
    <div className="primary-foreground overflow-auto rounded border border-gray-200 bg-background p-3 text-xs shadow-xl">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Shift Start Punctuality</TableHead>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Employee Name</TableHead>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Post</TableHead>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Site Name</TableHead>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Scheduled In</TableHead>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Scheduled Out</TableHead>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Actual In</TableHead>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Actual Out</TableHead>
            <TableHead className="bg-primary px-2 py-0 font-medium text-xs">Shift Start Punctuality</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {matchingShifts.map((row) => {
            const rowKey = `${row.employeeId || 'unknown'}-${row.shiftDate || 'no-date'}`;

            return (
              <TableRow key={rowKey}>
                <TableCell className="px-2 py-1 text-xs">{row.shiftStartPunctuality}</TableCell>
                <TableCell className="px-2 py-1 text-xs">
                  {isDemo ? maskString(row.employeeName ?? '') : (row.employeeName ?? '')}
                </TableCell>
                <TableCell className="px-2 py-1 text-xs">
                  {isDemo
                    ? maskString(row.costCenterFullPath?.split('/').pop() ?? '')
                    : (row.costCenterFullPath?.split('/').pop() ?? '')}
                </TableCell>
                <TableCell className="px-2 py-1 text-xs">
                  {isDemo ? maskString(row.siteName ?? '') : (row.siteName ?? '')}
                </TableCell>
                <TableCell className="px-2 py-1 text-xs">
                  {row.schDatetimeIn
                    ? new Date(row.schDatetimeIn).toLocaleTimeString([], {
                        hour: '2-digit',
                        hour12: true,
                        minute: '2-digit',
                        timeZone: 'UTC',
                      })
                    : ''}
                </TableCell>
                <TableCell className="px-2 py-1 text-xs">
                  {row.schDatetimeOut
                    ? new Date(row.schDatetimeOut).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                        timeZone: 'UTC',
                      })
                    : ''}
                </TableCell>
                <TableCell className="px-2 py-1 text-xs">
                  {row.actDatetimeIn
                    ? new Date(row.actDatetimeIn).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                        timeZone: 'UTC',
                      })
                    : ''}
                </TableCell>
                <TableCell className="px-2 py-1 text-xs">
                  {row.actDatetimeOut
                    ? new Date(row.actDatetimeOut).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                        timeZone: 'UTC',
                      })
                    : ''}
                </TableCell>

                <TableCell className="px-2 py-1 text-xs">
                  <div
                    style={{
                      backgroundColor: STATUS_COLOR_MAP[row.shiftStartPunctuality || ''],
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      margin: 'auto',
                    }}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
