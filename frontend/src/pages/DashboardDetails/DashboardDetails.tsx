import { useState } from 'react';
import type { DragEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, Save } from 'lucide-react';

import { Button } from '../../components/ui/Button/Button';
import { Card } from '../../components/ui/Card/Card';
import { Select } from '../../components/ui/Select/Select';
import { Modal } from '../../components/ui/Modal/Modal';
import { Toast } from '../../components/ui/Toast/Toast';
import type { ToastProps } from '../../components/ui/Toast/Toast';

import { Dashboard } from '../../components/dashboards/Dashboard/Dashboard';
import { DashboardSidePanel } from '../../components/dashboards/DashboardSidePanel/DashboardSidePanel';
import { WidgetPreviewModal } from '../../components/widgets/WidgetPreviewModal/WidgetPreviewModal';

import { dashboards, dashboardWidgets } from '../../mocks/dashboards';
import { widgets } from '../../mocks/widgets';
import { runs } from '../../mocks/runs';
import { segmentationResults } from '../../mocks/results';
import { userData } from '../../mocks/userData';

import type {
	Dashboard as DashboardData,
	DashboardWidget,
} from '../../types/dashboard';

import type { Widget, WidgetSelection } from '../../types/widget';

const GRID_OPTIONS = [1, 2, 3, 4].map((value) => ({
	value: String(value),
	label: String(value),
}));

export function DashboardDetails() {
	const { dashboardId } = useParams<{ dashboardId: string }>();
	const navigate = useNavigate();

	// TODO: Retrieve dashboard from Supabase.
	const dashboard = dashboards.find(
		(dashboard) => dashboard.dashboard_id === dashboardId,
	);

	if (!dashboard) {
		return (
			<div className="flex flex-col gap-4">
				<Button
					appearance="subtle"
					icon={ArrowLeft}
					className="self-start"
					onClick={() => navigate('/dashboards')}
				>
					All dashboards
				</Button>

				<Card>
					<p className="text-sm text-muted">Dashboard not found.</p>
				</Card>
			</div>
		);
	}

	return (
		<DashboardWorkspace
			key={dashboard.dashboard_id}
			initialDashboard={dashboard}
		/>
	);
}

interface DashboardWorkspaceProps {
	initialDashboard: DashboardData;
}

function DashboardWorkspace({ initialDashboard }: DashboardWorkspaceProps) {
	const navigate = useNavigate();

	const [dashboard, setDashboard] = useState(initialDashboard);

	// TODO: Retrieve dashboard-widget relationships from Supabase.
	const [links, setLinks] = useState<DashboardWidget[]>(() =>
		dashboardWidgets.filter(
			(link) => link.dashboard_id === initialDashboard.dashboard_id,
		),
	);

	const [savedDashboard, setSavedDashboard] = useState(initialDashboard);

	const [savedLinks, setSavedLinks] = useState<DashboardWidget[]>(() => [
		...links,
	]);

	const [panelCollapsed, setPanelCollapsed] = useState(false);

	const [draggedWidgetId, setDraggedWidgetId] = useState<string | null>(null);

	const [pendingWidgetId, setPendingWidgetId] = useState<string | null>(null);

	const [selection, setSelection] = useState<{
		widgetId: string;
		selection: WidgetSelection;
	} | null>(null);

	const [previewWidget, setPreviewWidget] = useState<Widget | null>(null);

	const [clearAllOpen, setClearAllOpen] = useState(false);

	const [toast, setToast] = useState<Omit<ToastProps, 'onDismiss'> | null>(
		null,
	);

	// TODO: Retrieve client widgets and runs from Supabase.
	const availableWidgets = widgets.filter(
		(widget) => widget.client_id === dashboard.client_id,
	);

	const availableRuns = runs.filter(
		(run) => run.client_id === dashboard.client_id,
	);

	const selectedWidget = availableWidgets.find(
		(widget) => widget.widget_id === selection?.widgetId,
	);

	const placedWidgetIds = links.map((link) => link.widget_id);

	const capacity = dashboard.grid_width * dashboard.grid_height;
	const isFull = links.length >= capacity;

	const hasChanges =
		dashboard.grid_width !== savedDashboard.grid_width ||
		dashboard.grid_height !== savedDashboard.grid_height ||
		links.length !== savedLinks.length ||
		links.some(
			(link) =>
				!savedLinks.some(
					(savedLink) =>
						savedLink.widget_id === link.widget_id &&
						savedLink.grid_x === link.grid_x &&
						savedLink.grid_y === link.grid_y,
				),
		);

	const handlePlace = (widgetId: string, x: number, y: number) => {
		const widget = availableWidgets.find(
			(widget) => widget.widget_id === widgetId,
		);

		if (!widget) return;

		if (
			!Number.isInteger(x) ||
			!Number.isInteger(y) ||
			x < 0 ||
			y < 0 ||
			x >= dashboard.grid_width ||
			y >= dashboard.grid_height
		) {
			return;
		}

		const source = links.find((link) => link.widget_id === widgetId);

		const target = links.find((link) => link.grid_x === x && link.grid_y === y);

		if (target?.widget_id === widgetId) return;
		if (target && !source) return;

		if (source) {
			setLinks((previous) =>
				previous.map((link) => {
					if (link.widget_id === source.widget_id) {
						return {
							...link,
							grid_x: x,
							grid_y: y,
						};
					}

					if (target && link.widget_id === target.widget_id) {
						return {
							...link,
							grid_x: source.grid_x,
							grid_y: source.grid_y,
						};
					}

					return link;
				}),
			);
		} else {
			setLinks((previous) => [
				...previous,
				{
					dashboard_id: dashboard.dashboard_id,
					widget_id: widgetId,
					grid_x: x,
					grid_y: y,
				},
			]);
		}

		setDraggedWidgetId(null);
		setPendingWidgetId(null);
	};

	const handleRemove = (widgetId: string) => {
		setLinks((previous) =>
			previous.filter((link) => link.widget_id !== widgetId),
		);

		if (selection?.widgetId === widgetId) {
			setSelection(null);
		}
	};

	const handleClearAll = () => {
		setLinks([]);
		setSelection(null);
		setPendingWidgetId(null);
		setDraggedWidgetId(null);
		setClearAllOpen(false);

		setToast({
			title: 'Dashboard cleared',
			description:
				'All widgets have been removed from the draft. Save changes to apply.',
			appearance: 'default',
		});
	};

	const handleDragStart = (event: DragEvent<HTMLElement>, widgetId: string) => {
		const isPlaced = placedWidgetIds.includes(widgetId);

		event.dataTransfer.setData('application/x-dashboard-widget', widgetId);

		event.dataTransfer.effectAllowed = isPlaced ? 'move' : 'copy';

		setDraggedWidgetId(widgetId);
		setPendingWidgetId(null);
	};

	const handleDragEnd = () => {
		setDraggedWidgetId(null);
	};

	const handleChoose = (widgetId: string) => {
		if (pendingWidgetId === widgetId) {
			setPendingWidgetId(null);
			return;
		}

		if (isFull || placedWidgetIds.includes(widgetId)) {
			return;
		}

		setPendingWidgetId(widgetId);
	};

	const handleSelect = (widget: Widget, widgetSelection: WidgetSelection) => {
		setSelection({
			widgetId: widget.widget_id,
			selection: widgetSelection,
		});

		setPendingWidgetId(null);
		setPanelCollapsed(false);
	};

	const handleResize = (width: number, height: number) => {
		const hasOutOfBoundsWidgets = links.some(
			(link) => link.grid_x >= width || link.grid_y >= height,
		);

		if (hasOutOfBoundsWidgets) {
			setToast({
				title: 'Unable to resize dashboard',
				description: 'Move or remove widgets outside the new grid first.',
				appearance: 'error',
			});

			return;
		}

		setDashboard((previous) => ({
			...previous,
			grid_width: width,
			grid_height: height,
		}));

		if (width * height <= links.length) {
			setPendingWidgetId(null);
		}
	};

	const handleSave = () => {
		if (!hasChanges) return;

		const updatedDashboard: DashboardData = {
			...dashboard,
			updated_date: new Date().toISOString(),
		};

		// TODO: Persist dashboard and widget relationships in Supabase.

		setDashboard(updatedDashboard);
		setSavedDashboard(updatedDashboard);
		setSavedLinks([...links]);

		setToast({
			title: 'Changes applied locally',
			description: 'Backend persistence is not connected yet.',
			appearance: 'success',
		});
	};

	return (
		<div className="-m-6 flex min-w-0">
			<div className="flex min-w-0 flex-1 flex-col gap-6 p-6">
				<Button
					appearance="subtle"
					size="sm"
					compact
					icon={ArrowLeft}
					className="self-start"
					onClick={() => navigate('/dashboards')}
				>
					All dashboards
				</Button>

				<div className="flex flex-wrap items-center justify-between gap-4">
					<div className="min-w-0">
						<h1 className="wrap-break-word text-2xl font-semibold">
							{dashboard.name}
						</h1>
					</div>

					<div className="flex flex-wrap items-end gap-3">
						<div className="w-24">
							<Select
								label="Columns"
								compact
								value={String(dashboard.grid_width)}
								options={GRID_OPTIONS}
								onChange={(event) =>
									handleResize(
										Number(event.target.value),
										dashboard.grid_height,
									)
								}
							/>
						</div>

						<div className="w-24">
							<Select
								label="Rows"
								compact
								value={String(dashboard.grid_height)}
								options={GRID_OPTIONS}
								onChange={(event) =>
									handleResize(dashboard.grid_width, Number(event.target.value))
								}
							/>
						</div>

						<Button
							appearance="default"
							size="sm"
							icon={Trash2}
							disabled={links.length === 0}
							onClick={() => setClearAllOpen(true)}
						>
							Clear dashboard
						</Button>

						<Button
							appearance="primary"
							size="sm"
							icon={Save}
							disabled={!hasChanges}
							onClick={handleSave}
						>
							Save changes
						</Button>
					</div>
				</div>

				{pendingWidgetId && (
					<div className="flex flex-wrap items-center justify-between gap-3 rounded-sm bg-primary/10 p-3">
						<p className="text-sm text-primary">
							Select an empty cell to place the widget.
						</p>

						<Button
							appearance="subtle"
							size="sm"
							onClick={() => setPendingWidgetId(null)}
						>
							Cancel
						</Button>
					</div>
				)}

				<Dashboard
					dashboard={dashboard}
					links={links}
					widgets={availableWidgets}
					results={segmentationResults}
					draggedWidgetId={draggedWidgetId}
					pendingWidgetId={pendingWidgetId}
					selectedWidgetId={selectedWidget?.widget_id}
					onPlace={handlePlace}
					onRemove={handleRemove}
					onDragStart={handleDragStart}
					onDragEnd={handleDragEnd}
					onSelect={handleSelect}
				/>
			</div>

			<DashboardSidePanel
				widgets={availableWidgets}
				runs={availableRuns}
				results={segmentationResults}
				userData={userData}
				placedWidgetIds={placedWidgetIds}
				pendingWidgetId={pendingWidgetId}
				isFull={isFull}
				collapsed={panelCollapsed}
				onToggle={() => setPanelCollapsed((previous) => !previous)}
				inspection={
					selectedWidget && selection
						? {
								widget: selectedWidget,
								selection: selection.selection,
							}
						: undefined
				}
				onCloseDetails={() => setSelection(null)}
				onPreview={setPreviewWidget}
				onChoose={handleChoose}
				onRemove={handleRemove}
				onDragStart={handleDragStart}
				onDragEnd={handleDragEnd}
			/>

			{previewWidget && (
				<WidgetPreviewModal
					key={previewWidget.widget_id}
					widget={previewWidget}
					result={segmentationResults[previewWidget.run_id]}
					userData={userData}
					onClose={() => setPreviewWidget(null)}
				/>
			)}

			{clearAllOpen && (
				<Modal
					open
					title="Clear dashboard"
					onClose={() => setClearAllOpen(false)}
					footer={
						<>
							<Button
								appearance="default"
								onClick={() => setClearAllOpen(false)}
							>
								Cancel
							</Button>

							<Button appearance="danger" onClick={handleClearAll}>
								Clear dashboard
							</Button>
						</>
					}
				>
					<p>
						Are you sure you want to remove all widgets from{' '}
						<strong>{dashboard.name}</strong>?
					</p>
				</Modal>
			)}

			{toast && <Toast {...toast} onDismiss={() => setToast(null)} />}
		</div>
	);
}
