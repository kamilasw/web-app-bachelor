import type { ClusteringAlgorithm, ClusteringConfiguration } from './ml.ts';

export type SegmentationRequest = ClusteringConfiguration & {
	name: string;
};

export interface SegmentationRun {
	run_id: string;
	client_id: string;
	algorithm: ClusteringAlgorithm;
	name: string;
	filepath: string;
}

export interface UpdateRunRequest {
	name: string;
}

interface AlgorithmParameterBase {
	name: string;
	label: string;
	required: boolean;
}

export interface NumericAlgorithmParameter extends AlgorithmParameterBase {
	type: 'number';
	min: number;
	exclusiveMin: boolean;
	step: number | 'any';
	nullable: boolean;
}

export interface SelectAlgorithmParameter extends AlgorithmParameterBase {
	type: 'select';
	options: {
		label: string;
		value: string;
	}[];
}

export type AlgorithmParameter =
	| NumericAlgorithmParameter
	| SelectAlgorithmParameter;

export interface Algorithm {
	id: ClusteringAlgorithm;
	name: string;
	parameters: AlgorithmParameter[];
}
