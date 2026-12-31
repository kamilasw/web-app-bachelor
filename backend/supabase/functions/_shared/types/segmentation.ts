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
