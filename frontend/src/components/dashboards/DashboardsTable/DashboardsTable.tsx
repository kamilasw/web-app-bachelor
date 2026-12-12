import { Eye, Pencil, Trash2 } from 'lucide-react';

import { Button } from '../../ui/Button/Button';
import { Table } from '../../ui/Table/Table';
import type { TableColumn } from '../../ui/Table/Table';

import type { DashboardSummary } from '../../../types/dashboard';

interface DashboardsTableProps {
	dashboards: DashboardSummary[];
	onView: (dashboard: DashboardSummary) => void;
	onEdit: (dashboard: DashboardSummary) => void;
	onDelete: (dashboard: DashboardSummary) => void;
}

export function DashboardsTable({
	dashboards,
	onView,
	onEdit,
	onDelete,
}: DashboardsTableProps) {
	const columns: TableColumn<DashboardSummary>[] = [
		{
			key: 'name',
			label: 'Name',
			render: (dashboard) => (
				<span className="font-medium">{dashboard.name}</span>
			),
		},
		{
			key: 'widgets',
			label: 'Widgets',
			render: (dashboard) => dashboard.widget_count,
		},
		{
			key: 'created_date',
			label: 'Created at',
			render: (dashboard) =>
				new Date(dashboard.created_date).toLocaleDateString(),
		},
		{
			key: 'updated_date',
			label: 'Last updated',
			render: (dashboard) =>
				new Date(dashboard.updated_date).toLocaleDateString(),
		},
		{
			key: 'actions',
			label: 'Actions',
			render: (dashboard) => (
				<div className="flex items-center gap-1">
					<Button
						appearance="subtle"
						size="sm"
						compact
						icon={Eye}
						aria-label={`View ${dashboard.name}`}
						onClick={() => onView(dashboard)}
					/>

					<Button
						appearance="subtle"
						size="sm"
						compact
						icon={Pencil}
						aria-label={`Rename ${dashboard.name}`}
						onClick={() => onEdit(dashboard)}
					/>

					<Button
						appearance="subtle"
						size="sm"
						compact
						icon={Trash2}
						aria-label={`Delete ${dashboard.name}`}
						onClick={() => onDelete(dashboard)}
					/>
				</div>
			),
		},
	];

	return (
		<Table
			columns={columns}
			rows={dashboards}
			getRowKey={(dashboard) => dashboard.dashboard_id}
			emptyMessage="No dashboards found."
		/>
	);
}
