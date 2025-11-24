/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import LeftSection from './components/left-section';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { DonutSkeleton } from '@/components/core/common/loading';
import RightSection from './components/right-section';
import type { TableauReportPageProps } from './components/types';
import { useTableauReportData } from './hooks/use-data-context';
export default function TableauReportPageContent({ clientName, displayName, isDemo }: TableauReportPageProps) {
  const { filteredRows, rows, isLoading } = useTableauReportData();
  // console.log('fr',rows);

  return (
    <div className="mb-2 flex gap-2">
      <div className="grid w-full grid-cols-9 gap-2">
        <div className="col-span-2 ml-2">
          {isLoading ? (
            <DonutSkeleton />
          ) : (
            <LeftSection
              rows={filteredRows as TableauReport[]}
              allRows={rows as TableauReport[]}
              clientName={clientName}
              isDemo={isDemo}
            />
          )}
        </div>
        <div className="col-span-7">
          <RightSection
            clientName={clientName}
            displayName={displayName}
            isDemo={isDemo}
            reports={filteredRows as TableauReport[]}
            allReports={rows as TableauReport[]}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
