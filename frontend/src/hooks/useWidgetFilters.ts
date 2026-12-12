import { useState } from 'react';

import type { Widget } from '../types/widget';
import type { SegmentationRun } from '../types/segmentation';

export function useWidgetFilters(
	widgets: Widget[],
	runs: SegmentationRun[],
	initialSort = 'none',
) {
	const [search, setSearch] = useState('');
	const [typeFilter, setTypeFilter] = useState('');
	const [runFilter, setRunFilter] = useState('');
	const [sort, setSort] = useState(initialSort);

	const getRunName = (runId: string) =>
		runs.find((run) => run.run_id === runId)?.name ?? 'Unknown run';

	const filteredWidgets = widgets
		.filter((widget) => {
			const matchesName = widget.name
				.toLowerCase()
				.includes(search.trim().toLowerCase());

			const matchesType = !typeFilter || widget.type === typeFilter;

			const matchesRun = !runFilter || widget.run_id === runFilter;

			return matchesName && matchesType && matchesRun;
		})
		.sort((a, b) => {
			switch (sort) {
				case 'name-asc':
					return a.name.localeCompare(b.name);

				case 'name-desc':
					return b.name.localeCompare(a.name);

				case 'type':
					return a.type.localeCompare(b.type);

				case 'run':
					return getRunName(a.run_id).localeCompare(getRunName(b.run_id));

				default:
					return 0;
			}
		});

	const hasFilters = Boolean(search || typeFilter || runFilter);

	const handleClearFilters = () => {
		setSearch('');
		setTypeFilter('');
		setRunFilter('');
	};

	return {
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
	};
}
