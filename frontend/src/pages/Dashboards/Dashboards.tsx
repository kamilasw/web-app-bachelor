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
import { DashboardFormModal } from '../../components/dashboards/DashboardFormModal/DashboardFormModal';

import {
	dashboards as mockDashboards,
	dashboardWidgets as mockDashboardWidgets,
} from '../../mocks/dashboards';

import type {
	Dashboard,
	DashboardFormData,
	DashboardSummary,
} from '../../types/dashboard';

export function Dashboards() {
	const navigate = useNavigate();

	const [dashboards, setDashboards] = useState(mockDashboards);
	const [dashboardWidgets, setDashboardWidgets] =
		useState(mockDashboardWidgets);

	const [search, setSearch] = useState('');

	const [formOpen, setFormOpen] = useState(false);
	const [dashboardToEdit, setDashboardToEdit] = useState<Dashboard | null>(
		null,
	);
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
		setDashboardToEdit(null);
		setFormOpen(true);
	};

	const handleView = (dashboard: Dashboard) => {
		navigate(`/dashboards/${dashboard.dashboard_id}`);
	};

	const handleEdit = (dashboard: Dashboard) => {
		setDashboardToEdit(dashboard);
		setFormOpen(true);
	};

	const handleCloseForm = () => {
		setFormOpen(false);
		setDashboardToEdit(null);
	};

	const handleSave = (data: DashboardFormData) => {
		const now = new Date().toISOString();

		if (dashboardToEdit) {
			// TODO: Update dashboard in Supabase.
			setDashboards((previous) =>
				previous.map((dashboard) =>
					dashboard.dashboard_id === dashboardToEdit.dashboard_id
						? {
								...dashboard,
								name: data.name,
								updated_date: now,
							}
						: dashboard,
				),
			);

			setToast({
				title: 'Dashboard updated',
				description: `"${data.name}" has been updated.`,
				appearance: 'success',
			});
		} else {
			const newDashboard: Dashboard = {
				dashboard_id: crypto.randomUUID(),
				client_id: 'client-001',
				name: data.name,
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
				description: `"${data.name}" has been created.`,
				appearance: 'success',
			});
		}

		handleCloseForm();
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
					onEdit={handleEdit}
					onDelete={setDashboardToDelete}
				/>

				<p className="text-sm text-muted">
					{filteredDashboards.length} of {dashboards.length} dashboards
				</p>
			</Card>

			{formOpen && (
				<DashboardFormModal
					dashboard={dashboardToEdit ?? undefined}
					onClose={handleCloseForm}
					onSubmit={handleSave}
				/>
			)}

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
						undone. Your saved widgets will not be deleted.
					</p>
				</Modal>
			)}

			{toast && <Toast {...toast} onDismiss={() => setToast(null)} />}
		</div>
	);
}
