export interface TableauReportPageProps {
  clientName: string;
  displayName?: string;
  isDemo?: boolean;
}

export type CategoryKey = 'clientName' | 'siteName' | 'ein';

export type ChartType = 'stacked' | 'split';

export type AggregatedData = {
  category: string;
  absent: number;
  early: number;
  late: number;
  missedPunch: number;
  OnTime: number;
  unconfirmed: number;
  yetToStart: number;
};

export type SortKey = Exclude<keyof AggregatedData, 'category'>;
