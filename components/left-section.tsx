import ShiftStartPunctualityChart from './emp-breakdown-chart';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';

export default function LeftSection({
  rows,
  allRows,
  clientName,
  isDemo,
}: {
  rows: TableauReport[];
  allRows: TableauReport[];
  clientName: string;
  isDemo?: boolean;
}) {
  return (
    <ShiftStartPunctualityChart data={rows} allRows={allRows ?? rows} clientName={clientName} isDemo={isDemo} />
  );
}
