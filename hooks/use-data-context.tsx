'use client';

import { createContext, useContext, useEffect, useMemo } from 'react';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import { useTableauReportStore } from './use-store';
import { useIsStoreLoading, useRows } from '@/components/core/hooks/useStoreHooks';
import { useFilter } from './use-context';
import { applyFilterValues } from '../utils/filter-helpers';

type TableauReportDataContextValue = {
  rows: TableauReport[];
  filteredRows: TableauReport[];
  isLoading: boolean;
  refresh: () => Promise<void>;
};

const TableauReportDataContext = createContext<TableauReportDataContextValue | undefined>(undefined);

export function TableauReportDataProvider({
  clientName,
  children,
}: {
  clientName: string;
  children: React.ReactNode;
}) {
  const store = useTableauReportStore('on-time-report-base', clientName);
  const rows = (useRows(store) as TableauReport[]) ?? [];
  const isLoading = useIsStoreLoading(store);
  const { setData, values } = useFilter();

  useEffect(() => {
    if (!rows || rows.length === 0) return;
    setData(rows);
  }, [rows, setData]);

  const filteredRows = useMemo(() => applyFilterValues(rows, values), [rows, values]);

  return (
    <TableauReportDataContext.Provider
      value={{
        rows,
        filteredRows,
        isLoading,
        refresh: () => store.refresh(),
      }}
    >
      {children}
    </TableauReportDataContext.Provider>
  );
}

export function useTableauReportData() {
  const context = useContext(TableauReportDataContext);
  if (!context) {
    throw new Error('useTableauReportData must be used within a TableauReportDataProvider');
  }
  return context;
}
