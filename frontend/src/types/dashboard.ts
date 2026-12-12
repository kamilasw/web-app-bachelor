export interface Dashboard {
	dashboard_id: string;
	client_id: string;
	name: string;
	created_date: string;
	updated_date: string;
	grid_width: number;
	grid_height: number;
}

export interface DashboardWidget {
	dashboard_id: string;
	widget_id: string;
	grid_x: number;
	grid_y: number;
}

export interface DashboardSummary extends Dashboard {
	widget_count: number;
}

export type DashboardFormData = Pick<Dashboard, 'name'>;
