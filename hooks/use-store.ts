/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useCustomerContext } from '@/components/dashboard/common/context';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { useStore } from '@/lib/core/client/store';

export function useTableauReportStore(alias: string, clientName: string) {
  const { customerName } = useCustomerContext();
  return useStore<TableauReport>({
    datasourceId: 'TableauReport',
    page: 'tableau-report-page',
    alias: `${alias}-${clientName}`,
    limit: 100000,
    includeCount: true,
    autoQuery: true,
    ignorePKDuplicate: true,
    onInitialized: async (store) => {
      // if the autoQuery is false, we need to set the loading to false manually if the
      // store is not programmatically loading any data
      // otherwise, the table will show loading state even until the first query is fired
      // store.setIsLoading(false);
      store.executeQuery({
        query: {
          filter: [
            {
              clientName: { like: customerName === 'allCustomers' ? '' : clientName },
            },
          ],
          sort: {
            schDatetimeIn: 1,
          },
        },
      });
    },
  });
}
