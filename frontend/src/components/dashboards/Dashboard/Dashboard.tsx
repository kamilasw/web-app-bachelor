import { useState } from 'react';
import type { DragEvent } from 'react';
import { GripVertical, Plus, X } from 'lucide-react';
import clsx from 'clsx';

import { Card } from '../../ui/Card/Card';
import { Button } from '../../ui/Button/Button';

import { WidgetRenderer } from '../../widgets/WidgetRenderer/WidgetRenderer';

import type {
	Dashboard as DashboardData,
	DashboardWidget,
} from '../../../types/dashboard';

import type { Widget, WidgetSelection } from '../../../types/widget';
import type { SegmentationResult } from '../../../types/segmentation';

interface DashboardProps {
	dashboard: DashboardData;
	links: DashboardWidget[];
	widgets: Widget[];
	results: Record<string, SegmentationResult>;

	draggedWidgetId: string | null;
	pendingWidgetId: string | null;
	selectedWidgetId?: string;

	onPlace: (widgetId: string, x: number, y: number) => void;
	onRemove: (widgetId: string) => void;

	onDragStart: (event: DragEvent<HTMLElement>, widgetId: string) => void;

	onDragEnd: () => void;

	onSelect: (widget: Widget, selection: WidgetSelection) => void;
}

export function Dashboard({
	dashboard,
	links,
	widgets,
	results,
	draggedWidgetId,
	pendingWidgetId,
	selectedWidgetId,
	onPlace,
	onRemove,
	onDragStart,
	onDragEnd,
	onSelect,
}: DashboardProps) {
	const [hoveredCell, setHoveredCell] = useState<number | null>(null);

	const cells = Array.from({
		length: dashboard.grid_width * dashboard.grid_height,
	});

	const draggedLink = links.find((link) => link.widget_id === draggedWidgetId);

	return (
		<div className="w-full min-w-0 overflow-x-auto">
			<div
				className="grid gap-3 lg:gap-4"
				style={{
					gridTemplateColumns: `repeat(
                        ${dashboard.grid_width},
                        minmax(0, 1fr)
                    )`,
				}}
			>
				{cells.map((_, index) => {
					const x = index % dashboard.grid_width;
					const y = Math.floor(index / dashboard.grid_width);

					const link = links.find(
						(link) => link.grid_x === x && link.grid_y === y,
					);

					const widget = widgets.find(
						(widget) => widget.widget_id === link?.widget_id,
					);

					const result = widget ? results[widget.run_id] : undefined;

					const canDrop =
						Boolean(draggedWidgetId) &&
						draggedWidgetId !== link?.widget_id &&
						(!link || Boolean(draggedLink));

					const isHovered = canDrop && hoveredCell === index;

					return (
						<div
							key={`${x}-${y}`}
							className={clsx(
								'min-h-0 min-w-0 rounded-lg',
								'transition-colors duration-150',
								isHovered && 'ring-2 ring-primary',
							)}
							onDragOver={(event) => {
								if (!canDrop) return;

								event.preventDefault();

								event.dataTransfer.dropEffect = draggedLink ? 'move' : 'copy';

								setHoveredCell(index);
							}}
							onDragLeave={(event) => {
								if (
									!(event.relatedTarget instanceof Node) ||
									!event.currentTarget.contains(event.relatedTarget)
								) {
									setHoveredCell(null);
								}
							}}
							onDrop={(event) => {
								if (!canDrop) return;

								event.preventDefault();

								const widgetId = event.dataTransfer.getData(
									'application/x-dashboard-widget',
								);

								if (widgetId === draggedWidgetId) {
									onPlace(widgetId, x, y);
								}

								setHoveredCell(null);
								onDragEnd();
							}}
						>
							{widget ? (
								<Card
									compact
									className={clsx(
										'flex h-full min-w-0 flex-col gap-3',
										selectedWidgetId === widget.widget_id && 'border-primary',
									)}
								>
									<div className="flex min-w-0 items-center gap-2">
										<span
											draggable
											onDragStart={(event) =>
												onDragStart(event, widget.widget_id)
											}
											onDragEnd={onDragEnd}
											className="shrink-0 cursor-grab active:cursor-grabbing"
											title="Drag to move widget"
										>
											<GripVertical
												className="size-5 text-muted"
												aria-hidden="true"
											/>
										</span>

										<h2
											className="min-w-0 flex-1 truncate text-sm font-medium lg:text-base"
											title={widget.name}
										>
											{widget.name}
										</h2>

										<Button
											appearance="subtle"
											size="sm"
											compact
											icon={X}
											className="shrink-0"
											aria-label={`Remove ${widget.name}`}
											onClick={() => onRemove(widget.widget_id)}
										/>
									</div>

									<div className="aspect-4/3 w-full min-w-0 min-h-36 max-h-80">
										{result ? (
											<WidgetRenderer
												widget={widget}
												result={result}
												onSelect={(selection) => onSelect(widget, selection)}
											/>
										) : (
											<p className="text-sm text-muted">
												Segmentation results are unavailable.
											</p>
										)}
									</div>
								</Card>
							) : link ? (
								<Card
									compact
									className="flex h-full min-h-40 flex-col items-center justify-center gap-3"
								>
									<p className="text-sm text-muted">Widget unavailable.</p>

									<Button size="sm" onClick={() => onRemove(link.widget_id)}>
										Remove widget
									</Button>
								</Card>
							) : (
								<div
									className={clsx(
										'flex h-full min-h-40 flex-col',
										'items-center justify-center gap-2',
										'rounded-lg border-2 border-dashed p-3',
										'transition-colors',
										isHovered || pendingWidgetId
											? 'border-primary bg-primary/5'
											: 'border-border-default',
									)}
								>
									{pendingWidgetId ? (
										<Button
											appearance="subtle"
											size="sm"
											icon={Plus}
											aria-label={`Place widget at column ${x + 1}, row ${y + 1}`}
											onClick={() => onPlace(pendingWidgetId, x, y)}
										>
											Place here
										</Button>
									) : (
										<></>
									)}
								</div>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
}
