import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';

import { Button } from '../../components/ui/Button/Button';
import { Card } from '../../components/ui/Card/Card';
import { Input } from '../../components/ui/Input/Input';
import { Modal } from '../../components/ui/Modal/Modal';
import { Toast } from '../../components/ui/Toast/Toast';
import type { ToastProps } from '../../components/ui/Toast/Toast';

import { DashboardsTable } from '../../components/dashboards/DashboardsTable/DashboardsTable';

import {
	dashboards as mockDashboards,
	dashboardWidgets as mockDashboardWidgets,
} from '../../mocks/dashboards';

import type { Dashboard, DashboardSummary } from '../../types/dashboard';

export function Dashboards() {
	const navigate = useNavigate();

	const [dashboards, setDashboards] = useState(mockDashboards);
	const [dashboardWidgets, setDashboardWidgets] =
		useState(mockDashboardWidgets);

	const [search, setSearch] = useState('');
	const [dashboardToDelete, setDashboardToDelete] = useState<Dashboard | null>(
		null,
	);

	const [toast, setToast] = useState<Omit<ToastProps, 'onDismiss'> | null>(
		null,
	);

	const filteredDashboards: DashboardSummary[] = dashboards
		.filter((dashboard) =>
			dashboard.name.toLowerCase().includes(search.trim().toLowerCase()),
		)
		.map((dashboard) => ({
			...dashboard,
			widget_count: dashboardWidgets.filter(
				(link) => link.dashboard_id === dashboard.dashboard_id,
			).length,
		}));

	// Dashboard actions

	const handleCreate = () => {
		handleView(handleSave());
	};

	const handleView = (dashboard: Dashboard) => {
		navigate(`/dashboards/${dashboard.dashboard_id}`);
	};

	const handleSave = () => {
		const now = new Date().toISOString();

		const newDashboard: Dashboard = {
			dashboard_id: crypto.randomUUID(),
			client_id: 'client-001',
			name: 'untitled',
			created_date: now,
			updated_date: now,
			grid_width: 2,
			grid_height: 2,
		};

		// TODO: Insert dashboard into Supabase.
		setDashboards((previous) => [newDashboard, ...previous]);

		setSearch('');

		setToast({
			title: 'Dashboard created',
			description: `new dashboard has been created.`,
			appearance: 'success',
		});

		return newDashboard;
	};

	const handleConfirmDelete = () => {
		if (!dashboardToDelete) return;

		const { dashboard_id, name } = dashboardToDelete;

		// TODO: Delete dashboard from Supabase.
		setDashboards((previous) =>
			previous.filter((dashboard) => dashboard.dashboard_id !== dashboard_id),
		);

		// Remove dashboard-widget relationships.
		setDashboardWidgets((previous) =>
			previous.filter((link) => link.dashboard_id !== dashboard_id),
		);

		setToast({
			title: 'Dashboard deleted',
			description: `"${name}" has been deleted.`,
			appearance: 'success',
		});

		setDashboardToDelete(null);
	};

	return (
		<div className="mx-auto flex max-w-6xl flex-col gap-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="text-2xl font-semibold">Your Dashboards</h1>

				<Button appearance="primary" icon={Plus} onClick={handleCreate}>
					New dashboard
				</Button>
			</div>

			<Card className="flex flex-col gap-4">
				<div className="w-full max-w-sm">
					<Input
						label="Search dashboards"
						placeholder="Search by name"
						value={search}
						onChange={(event) => setSearch(event.target.value)}
					/>
				</div>

				<DashboardsTable
					dashboards={filteredDashboards}
					onView={handleView}
					onDelete={setDashboardToDelete}
				/>

				<p className="text-sm text-muted">
					{filteredDashboards.length} of {dashboards.length} dashboards
				</p>
			</Card>

			{dashboardToDelete && (
				<Modal
					open
					title="Delete dashboard"
					onClose={() => setDashboardToDelete(null)}
					footer={
						<>
							<Button
								appearance="default"
								onClick={() => setDashboardToDelete(null)}
							>
								Cancel
							</Button>

							<Button appearance="danger" onClick={handleConfirmDelete}>
								Delete
							</Button>
						</>
					}
				>
					<p>
						Are you sure you want to delete{' '}
						<strong>{dashboardToDelete.name}</strong>? This action cannot be
						undone.
					</p>
				</Modal>
			)}

			{toast && <Toast {...toast} onDismiss={() => setToast(null)} />}
		</div>
	);
}
