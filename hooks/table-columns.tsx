/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { TableauReport } from '@/lib/common/ds/types/common/TableauReport';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useTableauReportTableColumns(
  store: Store<TableauReport>,
): AccessorKeyColumnDef<TableauReport>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<TableauReport>[] = [
      {
        accessorKey: 'actDatetimeIn',
        meta: {
          label: 'Act Datetime In',
        },
        size: 110,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Date" store={store} accessorKey="actDatetimeIn" title="Act Datetime In" />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="actDatetimeIn" {...props} />,
      },
      {
        accessorKey: 'actDatetimeOut',
        meta: {
          label: 'Act Datetime Out',
        },
        size: 110,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Date" store={store} accessorKey="actDatetimeOut" title="Act Datetime Out" />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="actDatetimeOut" {...props} />,
      },
      {
        accessorKey: 'clientName',
        meta: {
          label: 'Client Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="clientName" title="Client Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="clientName" {...props} />,
      },
      {
        accessorKey: 'status',
        meta: {
          label: 'Status',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="status" title="Status" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="status" {...props} />,
      },
      {
        accessorKey: 'clientRegion',
        meta: {
          label: 'Client Region',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="clientRegion" title="Client Region" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="clientRegion" {...props} />,
      },
      {
        accessorKey: 'costCenterFullPath',
        meta: {
          label: 'Cost Center Full Path',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Text"
              store={store}
              accessorKey="costCenterFullPath"
              title="Cost Center Full Path"
            />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="costCenterFullPath" {...props} />,
      },
      {
        accessorKey: 'costCenterOvertimeRate',
        meta: {
          label: 'Cost Center Overtime Rate',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="costCenterOvertimeRate"
              title="Cost Center Overtime Rate"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="costCenterOvertimeRate" {...props} />,
      },
      {
        accessorKey: 'costCenterRate',
        meta: {
          label: 'Cost Center Rate',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="costCenterRate" title="Cost Center Rate" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="costCenterRate" {...props} />,
      },
      {
        accessorKey: 'dwhInsTs',
        meta: {
          label: 'Dwh Ins Ts',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="dwhInsTs" title="Dwh Ins Ts" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="dwhInsTs" {...props} />,
      },
      {
        accessorKey: 'dwhUpdtTs',
        meta: {
          label: 'Dwh Updt Ts',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="dwhUpdtTs" title="Dwh Updt Ts" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="dwhUpdtTs" {...props} />,
      },
      {
        accessorKey: 'ein',
        meta: {
          label: 'Ein',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="ein" title="Ein" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="ein" {...props} />,
      },
      {
        accessorKey: 'employeeId',
        meta: {
          label: 'Employee Id',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="employeeId" title="Employee Id" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="employeeId" {...props} />,
      },
      {
        accessorKey: 'employeeName',
        meta: {
          label: 'Employee Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="employeeName" title="Employee Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="employeeName" {...props} />,
      },
      {
        accessorKey: 'employeeRate',
        meta: {
          label: 'Employee Rate',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="employeeRate" title="Employee Rate" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="employeeRate" {...props} />,
      },
      {
        accessorKey: 'metroOneRegion',
        meta: {
          label: 'Metro One Region',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="metroOneRegion" title="Metro One Region" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="metroOneRegion" {...props} />,
      },
      {
        accessorKey: 'notSchButWorked',
        meta: {
          label: 'Not Sch But Worked',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="notSchButWorked" title="Not Sch But Worked" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="notSchButWorked" {...props} />,
      },
      {
        accessorKey: 'openShiftFlag',
        meta: {
          label: 'Open Shift Flag',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="openShiftFlag" title="Open Shift Flag" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="openShiftFlag" {...props} />,
      },
      {
        accessorKey: 'performanceManagerName',
        meta: {
          label: 'Performance Manager Name',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Text"
              store={store}
              accessorKey="performanceManagerName"
              title="Performance Manager Name"
            />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="performanceManagerName" {...props} />,
      },
      {
        accessorKey: 'schButAbsent',
        meta: {
          label: 'Sch But Absent',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="schButAbsent" title="Sch But Absent" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="schButAbsent" {...props} />,
      },
      {
        accessorKey: 'schDatetimeIn',
        meta: {
          label: 'Sch Datetime In',
        },
        size: 110,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Date" store={store} accessorKey="schDatetimeIn" title="Sch Datetime In" />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="schDatetimeIn" {...props} />,
      },
      {
        accessorKey: 'schDatetimeOut',
        meta: {
          label: 'Sch Datetime Out',
        },
        size: 110,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Date" store={store} accessorKey="schDatetimeOut" title="Sch Datetime Out" />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="schDatetimeOut" {...props} />,
      },
      {
        accessorKey: 'scheduledHours',
        meta: {
          label: 'Scheduled Hours',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="scheduledHours" title="Scheduled Hours" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="scheduledHours" {...props} />,
      },
      {
        accessorKey: 'scheduledMinutes',
        meta: {
          label: 'Scheduled Minutes',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="scheduledMinutes"
              title="Scheduled Minutes"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="scheduledMinutes" {...props} />,
      },
      {
        accessorKey: 'shiftCosts',
        meta: {
          label: 'Shift Costs',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="shiftCosts" title="Shift Costs" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="shiftCosts" {...props} />,
      },
      {
        accessorKey: 'shiftDate',
        meta: {
          label: 'Shift Date',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="shiftDate" title="Shift Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="shiftDate" {...props} />,
      },
      {
        accessorKey: 'shiftLostRevenue',
        meta: {
          label: 'Shift Lost Revenue',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="shiftLostRevenue"
              title="Shift Lost Revenue"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="shiftLostRevenue" {...props} />,
      },
      {
        accessorKey: 'shiftRevenue',
        meta: {
          label: 'Shift Revenue',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="shiftRevenue" title="Shift Revenue" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="shiftRevenue" {...props} />,
      },
      {
        accessorKey: 'shiftStartPunctuality',
        meta: {
          label: 'Shift Start Punctuality',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Text"
              store={store}
              accessorKey="shiftStartPunctuality"
              title="Shift Start Punctuality"
            />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="shiftStartPunctuality" {...props} />,
      },
      {
        accessorKey: 'siteName',
        meta: {
          label: 'Site Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="siteName" title="Site Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="siteName" {...props} />,
      },
      {
        accessorKey: 'startEarlyVarianceMinutes',
        meta: {
          label: 'Start Early Variance Minutes',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="startEarlyVarianceMinutes"
              title="Start Early Variance Minutes"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="startEarlyVarianceMinutes" {...props} />,
      },
      {
        accessorKey: 'startLateVarianceMinutes',
        meta: {
          label: 'Start Late Variance Minutes',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="startLateVarianceMinutes"
              title="Start Late Variance Minutes"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="startLateVarianceMinutes" {...props} />,
      },
      {
        accessorKey: 'startVarianceMinutes',
        meta: {
          label: 'Start Variance Minutes',
        },
        size: 90,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="startVarianceMinutes"
              title="Start Variance Minutes"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="startVarianceMinutes" {...props} />,
      },
      {
        accessorKey: 'workHours',
        meta: {
          label: 'Work Hours',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="workHours" title="Work Hours" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="workHours" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
