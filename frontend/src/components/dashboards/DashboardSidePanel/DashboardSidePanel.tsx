import { useState } from 'react';
import type { DragEvent } from 'react';
import { ArrowLeft, Eye, Plus, Check, X } from 'lucide-react';
import clsx from 'clsx';

import { SidePanel } from '../../ui/SidePanel/SidePanel';
import { Button } from '../../ui/Button/Button';
import { Card } from '../../ui/Card/Card';
import { Input } from '../../ui/Input/Input';
import { Select } from '../../ui/Select/Select';
import { Checkbox } from '../../ui/Checkbox/Checkbox';

import { WidgetDetails } from '../../widgets/details/WidgetDetails/WidgetDetails';

import { useWidgetFilters } from '../../../hooks/useWidgetFilters';
import { WIDGET_TYPES } from '../../../constants/widgets';

import type { Widget, WidgetSelection } from '../../../types/widget';
import type {
	SegmentationRun,
	SegmentationResult,
	UserData,
} from '../../../types/segmentation';

interface DashboardSidePanelProps {
	widgets: Widget[];
	runs: SegmentationRun[];
	results: Record<string, SegmentationResult>;
	userData?: UserData;

	placedWidgetIds: string[];
	pendingWidgetId: string | null;
	isFull: boolean;

	collapsed: boolean;
	onToggle: () => void;

	inspection?: {
		widget: Widget;
		selection: WidgetSelection;
	};

	onCloseDetails: () => void;
	onPreview: (widget: Widget) => void;
	onChoose: (widgetId: string) => void;
	onRemove: (widgetId: string) => void;
	onDragStart: (event: DragEvent<HTMLElement>, widgetId: string) => void;
	onDragEnd: () => void;
}

export function DashboardSidePanel({
	widgets,
	runs,
	results,
	userData,
	placedWidgetIds,
	pendingWidgetId,
	isFull,
	collapsed,
	onToggle,
	inspection,
	onCloseDetails,
	onPreview,
	onChoose,
	onRemove,
	onDragStart,
	onDragEnd,
}: DashboardSidePanelProps) {
	const {
		search,
		setSearch,
		typeFilter,
		setTypeFilter,
		runFilter,
		setRunFilter,
		sort,
		setSort,
		filteredWidgets,
		hasFilters,
		handleClearFilters,
		getRunName,
	} = useWidgetFilters(widgets, runs, 'name-asc');

	const [onlyUnadded, setOnlyUnadded] = useState(false);

	const visibleWidgets = onlyUnadded
		? filteredWidgets.filter(
				(widget) => !placedWidgetIds.includes(widget.widget_id),
			)
		: filteredWidgets;

	const hasActiveFilters = hasFilters || onlyUnadded;

	const clearAllFilters = () => {
		handleClearFilters();
		setOnlyUnadded(false);
	};

	return (
		<SidePanel
			position="right"
			collapsed={collapsed}
			onToggle={onToggle}
			expandedWidth={340}
			collapsedWidth={64}
			aria-label="Dashboard side panel"
			className="sticky top-16 h-[calc(100dvh-4rem)] self-start"
			header={
				<h2 className="font-semibold">
					{inspection ? 'Details' : 'Available widgets'}
				</h2>
			}
		>
			{!collapsed && (
				<div className="flex flex-col gap-4 p-4">
					{inspection ? (
						<>
							<Button
								appearance="subtle"
								size="sm"
								icon={ArrowLeft}
								className="self-start"
								onClick={onCloseDetails}
							>
								Back to widgets
							</Button>

							<p className="font-medium">{inspection.widget.name}</p>

							<WidgetDetails
								selection={inspection.selection}
								result={results[inspection.widget.run_id]}
								userData={userData}
							/>
						</>
					) : (
						<>
							<Input
								label="Search"
								placeholder="Search widgets"
								value={search}
								onChange={(event) => setSearch(event.target.value)}
								compact
							/>

							<Select
								label="Graph type"
								value={typeFilter}
								options={[
									{ value: '', label: 'All types' },
									...WIDGET_TYPES.map((type) => ({
										value: type.value,
										label: type.label,
									})),
								]}
								onChange={(event) => setTypeFilter(event.target.value)}
								compact
							/>

							<Select
								label="Segmentation run"
								value={runFilter}
								options={[
									{ value: '', label: 'All runs' },
									...runs.map((run) => ({
										value: run.run_id,
										label: run.name,
									})),
								]}
								onChange={(event) => setRunFilter(event.target.value)}
								compact
							/>

							<Select
								label="Sort by"
								value={sort}
								options={[
									{
										value: 'name-asc',
										label: 'Name (A–Z)',
									},
									{
										value: 'name-desc',
										label: 'Name (Z–A)',
									},
									{
										value: 'type',
										label: 'Graph type',
									},
									{
										value: 'run',
										label: 'Segmentation run',
									},
								]}
								onChange={(event) => setSort(event.target.value)}
								compact
							/>

							<Checkbox
								label="Show only unadded widgets"
								checked={onlyUnadded}
								onChange={(event) => setOnlyUnadded(event.target.checked)}
							/>

							<div className="flex items-center justify-between">
								<p className="text-xs text-muted">
									{visibleWidgets.length} of {widgets.length} widgets
								</p>

								{hasActiveFilters && (
									<Button
										appearance="subtle"
										size="sm"
										compact
										onClick={clearAllFilters}
									>
										Clear filters
									</Button>
								)}
							</div>

							<p className="text-xs text-muted">
								{isFull
									? 'The dashboard grid is full.'
									: 'Drag a widget onto an empty grid cell.'}
							</p>

							{visibleWidgets.length === 0 && (
								<p className="text-sm text-muted">No widgets found.</p>
							)}

							{visibleWidgets.map((widget) => {
								const type = WIDGET_TYPES.find(
									(type) => type.value === widget.type,
								);

								const Icon = type?.icon;
								const placed = placedWidgetIds.includes(widget.widget_id);
								const pending = pendingWidgetId === widget.widget_id;
								const canAdd = !placed && !isFull;

								return (
									<Card
										key={widget.widget_id}
										compact
										draggable={canAdd}
										onDragStart={(event) => {
											if (canAdd) {
												onDragStart(event, widget.widget_id);
											}
										}}
										onDragEnd={onDragEnd}
										className={clsx(
											'flex flex-col gap-2',
											'transition-colors duration-150',
											canAdd &&
												'cursor-grab hover:border-primary active:cursor-grabbing',
											pending && 'border-primary',
										)}
									>
										<div className="flex items-start gap-2">
											{Icon && (
												<Icon
													className="size-4 shrink-0 text-muted"
													aria-hidden="true"
												/>
											)}

											<div className="min-w-0 flex-1">
												<p className="wrap-break-word text-sm font-medium">
													{widget.name}
												</p>

												<p className="text-xs text-muted">
													{type?.label ?? widget.type}
												</p>

												<p className="truncate text-xs text-muted">
													{getRunName(widget.run_id)}
												</p>
											</div>
										</div>

										<div className="flex items-center justify-end gap-1">
											<Button
												appearance="subtle"
												size="sm"
												compact
												icon={Eye}
												aria-label={`Preview ${widget.name}`}
												onClick={() => onPreview(widget)}
											/>

											{placed ? (
												<Button
													appearance="subtle"
													size="sm"
													compact
													className="group min-w-20"
													aria-label={`Remove ${widget.name} from dashboard`}
													onClick={() => onRemove(widget.widget_id)}
												>
													<span className="inline-flex items-center gap-1 text-success group-hover:hidden group-focus-visible:hidden">
														<Check className="size-4" />
														Added
													</span>

													<span className="hidden items-center gap-1 text-danger group-hover:inline-flex group-focus-visible:inline-flex">
														<X className="size-4" />
														Remove
													</span>
												</Button>
											) : (
												<Button
													appearance={pending ? 'primary' : 'subtle'}
													size="sm"
													compact
													icon={pending ? undefined : Plus}
													disabled={!canAdd && !pending}
													onClick={() => onChoose(widget.widget_id)}
												>
													{pending ? 'Cancel' : 'Place'}
												</Button>
											)}
										</div>
									</Card>
								);
							})}
						</>
					)}
				</div>
			)}
		</SidePanel>
	);
}
