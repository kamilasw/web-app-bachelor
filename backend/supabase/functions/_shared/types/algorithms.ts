import type {
	Algorithm,
	NumericAlgorithmParameter,
	SelectAlgorithmParameter,
} from './segmentation.ts';

const clusterCount: NumericAlgorithmParameter = {
	name: 'n_clusters',
	label: 'Number of clusters',
	type: 'number',
	required: true,
	min: 2,
	exclusiveMin: false,
	step: 1,
	nullable: false,
};

const metric: SelectAlgorithmParameter = {
	name: 'metric',
	label: 'Distance metric',
	type: 'select',
	required: true,
	options: [
		{ label: 'Euclidean', value: 'euclidean' },
		{ label: 'Manhattan', value: 'manhattan' },
		{ label: 'Cosine', value: 'cosine' },
	],
};

export const algorithms: Algorithm[] = [
	{
		id: 'kmeans',
		name: 'K-means',
		parameters: [clusterCount],
	},
	{
		id: 'dbscan',
		name: 'DBSCAN',
		parameters: [
			{
				name: 'eps',
				label: 'Epsilon',
				type: 'number',
				required: true,
				min: 0,
				exclusiveMin: true,
				step: 'any',
				nullable: false,
			},
			{
				name: 'min_samples',
				label: 'Minimum samples',
				type: 'number',
				required: true,
				min: 1,
				exclusiveMin: false,
				step: 1,
				nullable: false,
			},
			metric,
		],
	},
	{
		id: 'agglomerative',
		name: 'Agglomerative clustering',
		parameters: [
			{
				...clusterCount,
				required: false,
				nullable: true,
			},
			{
				name: 'distance_threshold',
				label: 'Distance threshold',
				type: 'number',
				required: false,
				min: 0,
				exclusiveMin: false,
				step: 'any',
				nullable: true,
			},
			{
				name: 'linkage',
				label: 'Linkage',
				type: 'select',
				required: true,
				options: [
					{ label: 'Single', value: 'single' },
					{ label: 'Complete', value: 'complete' },
					{ label: 'Average', value: 'average' },
					{ label: 'Ward', value: 'ward' },
				],
			},
			metric,
		],
	},
	{
		id: 'gmm',
		name: 'Gaussian mixture model',
		parameters: [clusterCount],
	},
];
