'use client';

import StatusAxisChart from './timeline-chart';
import SiteComparisonChart from './sitecomparsion';
import HoursTable from './hours-table';
// import TableauReportTableWithSearch from './table-with-search';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { DonutSkeleton } from '@/components/core/common/loading';
import type { TableauReportPageProps } from './types';

export default function RightSection({
  clientName,
  displayName,
  isDemo,
  reports,
  allReports,
  isLoading,
}: TableauReportPageProps & { reports: TableauReport[]; allReports: TableauReport[]; isLoading: boolean }) {
  const safeReports = reports ?? [];
  const safeAllReports = allReports ?? [];

  return (
    <div className="flex flex-col gap-2">
      {isLoading ? (
        <DonutSkeleton />
      ) : (
        <StatusAxisChart data={safeReports} allRows={safeAllReports} clientName={clientName} isDemo={isDemo} />
      )}
      {isLoading ? (
        <DonutSkeleton />
      ) : (
        <SiteComparisonChart
          reports={safeReports}
          allReports={safeAllReports}
          clientName={clientName}
          displayName={displayName}
          isDemo={isDemo}
        />
      )}
      {isLoading ? (
        <DonutSkeleton />
      ) : (
        <HoursTable rows={safeReports} clientName={clientName} isDemo={isDemo} />
      )}
    </div>
  );
}
