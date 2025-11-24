'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import PageShell from '@/components/core/page/page-shell';
import { FilterProvider } from './hooks/use-context';
import CascadingMultiCombos from './components/combobox';
import CountdownTimer from './count-down-timer';
import dynamic from 'next/dynamic';
import type { TableauReportPageProps } from './components/types';
import { TableauReportDataProvider } from './hooks/use-data-context';
// import { usePathname } from 'next/navigation';
const PageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function TableauReportPage({ clientName, displayName, isDemo }: TableauReportPageProps) {
  clientName = clientName || 'JP Morgan Chase';
  // const pathname = usePathname();
  // //split the path
  // const path = pathname.split('/');
  // clientName = path[2];
  // console.log(clientName);
  return (
    <FilterProvider>
      <TableauReportDataProvider clientName={clientName}>
        <PageShell title="On-Time Monitoring" noPadding headerEndContent={<CountdownTimer clientName={clientName} />}>
          <Suspense fallback={<Suspended name="TableauReport Page" />}>
            <div className="flex flex-col pt-2">
              <CascadingMultiCombos clientName={clientName} isDemo={isDemo} />
              <PageContent clientName={clientName} displayName={displayName} isDemo={isDemo} />
            </div>
          </Suspense>
        </PageShell>
      </TableauReportDataProvider>
    </FilterProvider>
  );
}
