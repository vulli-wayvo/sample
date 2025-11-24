import { proxy, useSnapshot } from 'valtio';
import type { CategoryKey, ChartType, SortKey } from './types';

export const onTimeStateProxy = proxy<{
  categoryKey: CategoryKey;
  chartType: ChartType;
  sortBy: SortKey;
  filters: {
    metroOneRegion: string[];
    clientName: string[];
    siteName: string[];
    ein: string[];
    employeeName: string[];
    shiftStartPunctuality: string[];
    status: string[];
    schDatetimeInText: string[];
    schDay: string[];
    schDatetimeIn: string[];
  };
  initialOptions: {
    metroOneRegion: string[];
    clientName: string[];
    siteName: string[];
    ein: string[];
    employeeName: string[];
    shiftStartPunctuality: string[];
    status: string[];
    schDatetimeInText: string[];
    schDay: string[];
    schDatetimeIn: string[];
  };
}>({
  categoryKey: 'clientName',
  chartType: 'stacked',
  sortBy: 'OnTime',
  filters: {
    metroOneRegion: [],
    clientName: [],
    siteName: [],
    ein: [],
    employeeName: [],
    shiftStartPunctuality: [],
    status: [],
    schDatetimeInText: [],
    schDay: [],
    schDatetimeIn: [],
  },
  initialOptions: {
    metroOneRegion: [],
    clientName: [],
    siteName: [],
    ein: [],
    employeeName: [],
    shiftStartPunctuality: [],
    status: [],
    schDatetimeInText: [],
    schDay: [],
    schDatetimeIn: [],
  },
});

function setCategoryKey(categoryKey: CategoryKey) {
  onTimeStateProxy.categoryKey = categoryKey;
}

export const useCategoryKeyState = () => {
  return [useSnapshot(onTimeStateProxy).categoryKey, setCategoryKey] as const;
};

function setChartType(chartType: ChartType) {
  onTimeStateProxy.chartType = chartType;
}

export const useChartTypeState = () => {
  return [useSnapshot(onTimeStateProxy).chartType, setChartType] as const;
};

function setSortBy(sortBy: SortKey) {
  onTimeStateProxy.sortBy = sortBy;
}

export const useSortByState = () => {
  return [useSnapshot(onTimeStateProxy).sortBy, setSortBy] as const;
};

function setFilters(key: keyof typeof onTimeStateProxy.filters, filters: string[]) {
  onTimeStateProxy.filters[key] = filters;
}

export const useFilterState = (key: keyof typeof onTimeStateProxy.filters) => {
  return [useSnapshot(onTimeStateProxy).filters[key], setFilters] as const;
};
