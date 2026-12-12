import type { Dashboard, DashboardWidget } from '../types/dashboard';

// to do : get dashboards from backend
export const dashboards: Dashboard[] = [
	{
		dashboard_id: 'dashboard-001',
		client_id: 'client-001',
		name: 'Customer overview',
		created_date: '2026-12-01T10:00:00Z',
		updated_date: '2026-12-04T14:30:00Z',
		grid_width: 2,
		grid_height: 2,
	},
	{
		dashboard_id: 'dashboard-002',
		client_id: 'client-001',
		name: 'Segmentation comparison',
		created_date: '2026-12-05T09:00:00Z',
		updated_date: '2026-12-08T11:00:00Z',
		grid_width: 2,
		grid_height: 2,
	},
	{
		dashboard_id: 'dashboard-003',
		client_id: 'client-001',
		name: 'New analysis',
		created_date: '2026-12-09T12:00:00Z',
		updated_date: '2026-12-09T12:00:00Z',
		grid_width: 2,
		grid_height: 2,
	},
];

// to do: get dashboard-widget relationships from backend.
export const dashboardWidgets: DashboardWidget[] = [
	{
		dashboard_id: 'dashboard-001',
		widget_id: 'widget-001',
		grid_x: 0,
		grid_y: 0,
	},
	{
		dashboard_id: 'dashboard-001',
		widget_id: 'widget-003',
		grid_x: 1,
		grid_y: 0,
	},
	{
		dashboard_id: 'dashboard-001',
		widget_id: 'widget-005',
		grid_x: 0,
		grid_y: 1,
	},
	{
		dashboard_id: 'dashboard-002',
		widget_id: 'widget-001',
		grid_x: 0,
		grid_y: 0,
	},
	{
		dashboard_id: 'dashboard-002',
		widget_id: 'widget-002',
		grid_x: 1,
		grid_y: 0,
	},
	{
		dashboard_id: 'dashboard-002',
		widget_id: 'widget-004',
		grid_x: 0,
		grid_y: 1,
	},
];
