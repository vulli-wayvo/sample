import React, { createContext, useContext, useState, useMemo, type Dispatch } from 'react';

export const FILTER_FIELDS = [
  'clientName',
  'metroOneRegion',
  'siteName',
  'ein',
  'employeeName',
  'shiftStartPunctuality',
  'status',
  'schDatetimeInText',
  'schDay',
  'schDatetimeIn',
] as const;

export type FilterKey = (typeof FILTER_FIELDS)[number];

export type FilterValues = Record<FilterKey, string[]>;

type FilterContextType = {
  values: FilterValues;
  data: any[];
  setValues: Dispatch<React.SetStateAction<FilterValues>>;
  setValue: <K extends keyof FilterValues>(key: K, value: string[]) => void;
  setData: (newData: any[]) => void;
  getOptions: <K extends keyof FilterValues>(key: K) => string[];
  initialOptions: Record<keyof FilterValues, string[]>;
  setInitialOptions: Dispatch<React.SetStateAction<Record<keyof FilterValues, string[]>>>;
  interactiveFilters: Partial<Record<FilterKey, string[]>>;
  setInteractiveValue: (key: FilterKey, selections: string[] | null) => void;
  clearInteractiveKey: (key: FilterKey) => void;
  clearAllInteractive: () => void;
};

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider = ({ children }: { children: React.ReactNode }) => {
  const [values, setValues] = useState<FilterValues>({
    clientName: [],
    metroOneRegion: [],
    siteName: [],
    ein: [],
    employeeName: [],
    shiftStartPunctuality: [],
    status: [],
    schDatetimeInText: [],
    schDay: [],
    schDatetimeIn: [],
  });
  const [initialOptions, setInitialOptions] = useState<Record<keyof FilterValues, string[]>>({
    clientName: [],
    metroOneRegion: [],
    siteName: [],
    ein: [],
    employeeName: [],
    shiftStartPunctuality: [],
    status: [],
    schDatetimeInText: [],
    schDay: [],
    schDatetimeIn: [],
  });

  const [data, setData] = useState<any[]>([]);
  const [interactiveFilters, setInteractiveFilters] = useState<Partial<Record<FilterKey, string[]>>>({});

  const optionsMap = useMemo(() => {
    const map: Record<string, string[]> = {};

    if (!data || data.length === 0) return map;

    FILTER_FIELDS.forEach((key) => {
      const filterMetro = values.metroOneRegion;
      const filterSite = values.siteName;
      const filterEin = values.ein;
      const filterEmployee = values.employeeName;
      const filterPunctuality = values.shiftStartPunctuality;
      const filterStatus = values.status;
      const filterScheduleTimeInText = values.schDatetimeInText;
      const filterScheduleDay = values.schDay;
      const filterScheduleTimeIn = values.schDatetimeIn;
      const filterClientName = values.clientName;

      const clientActive = filterClientName.length > 0 && !filterClientName.includes('(All)');
      const metroActive = filterMetro.length > 0 && !filterMetro.includes('(All)');
      const siteActive = filterSite.length > 0 && !filterSite.includes('(All)');
      const einActive = filterEin.length > 0 && !filterEin.includes('(All)');
      const employeeActive = filterEmployee.length > 0 && !filterEmployee.includes('(All)');
      const punctualityActive = filterPunctuality.length > 0 && !filterPunctuality.includes('(All)');
      const statusActive = filterStatus.length > 0 && !filterStatus.includes('(All)');
      const scheduleTimeInTextActive =
        filterScheduleTimeInText.length > 0 && !filterScheduleTimeInText.includes('(All)');
      const scheduleDayActive = filterScheduleDay.length > 0 && !filterScheduleDay.includes('(All)');
      const scheduleTimeInActive = filterScheduleTimeIn.length > 0 && !filterScheduleTimeIn.includes('(All)');
      const filteredData = data.filter((row) => {
        return (
          (key === 'clientName' || !clientActive || filterClientName.includes(row.clientName)) &&
          (key === 'metroOneRegion' ||
            !metroActive ||
            (row.metroOneRegion && filterMetro.includes(row.metroOneRegion))) &&
          (key === 'siteName' || !siteActive || filterSite.includes(row.siteName)) &&
          (key === 'ein' || !einActive || filterEin.includes(row.ein)) &&
          (key === 'employeeName' || !employeeActive || filterEmployee.includes(row.employeeName)) &&
          (key === 'shiftStartPunctuality' ||
            !punctualityActive ||
            filterPunctuality.includes(row.shiftStartPunctuality)) &&
          (key === 'status' || !statusActive || filterStatus.includes(row.status)) &&
          (key === 'schDatetimeInText' ||
            !scheduleTimeInTextActive ||
            filterScheduleTimeInText.includes(row.schDatetimeInText)) &&
          (key === 'schDay' || !scheduleDayActive || filterScheduleDay.includes(row.schDay)) &&
          (key === 'schDatetimeIn' || !scheduleTimeInActive || filterScheduleTimeIn.includes(row.schDatetimeIn))
        );
      });

      const uniqueOptions = Array.from(new Set(filteredData.map((row) => row[key]).filter(Boolean)));
      map[key] = uniqueOptions.length > 0 ? ['(All)', ...uniqueOptions] : [];
    });

    return map;
  }, [data, values]);
  const getOptions = <K extends keyof FilterValues>(key: K) => optionsMap[key] || ['(All)'];

  const setValue = <K extends keyof FilterValues>(key: K, selected: string[]) => {
    const options = getOptions(key); // includes '(All)'
    const realOptions = options.filter((o) => o !== '(All)');

    setValues((prev) => {
      let newValues: string[];
      if (selected.includes('(All)')) {
        const isAllSelected = realOptions.every((opt) => prev[key].includes(opt));
        newValues = isAllSelected ? [] : ['(All)', ...realOptions];
      } else {
        const allSelected = realOptions.length > 0 && realOptions.every((opt) => selected.includes(opt));
        newValues = allSelected ? ['(All)', ...realOptions] : selected;
      }
      return { ...prev, [key]: newValues };
    });
  };

  const setInteractiveValue = (key: FilterKey, selections: string[] | null) => {
    setInteractiveFilters((prev) => {
      if (!selections || selections.length === 0) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: selections };
    });
  };

  const clearInteractiveKey = (key: FilterKey) => {
    setInteractiveFilters((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const clearAllInteractive = () => {
    setInteractiveFilters({});
  };

  return (
    <FilterContext.Provider
      value={{
        values,
        data,
        setValue,
        setData,
        getOptions,
        setValues,
        initialOptions,
        setInitialOptions,
        interactiveFilters,
        setInteractiveValue,
        clearInteractiveKey,
        clearAllInteractive,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
};

export const useFilter = () => {
  const context = useContext(FilterContext);
  if (!context) throw new Error('useFilter must be used within a FilterProvider');
  return context;
};
