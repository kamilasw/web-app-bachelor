export type ClusteringAlgorithm = 'kmeans' | 'dbscan' | 'agglomerative' | 'gmm';
export type Metric = 'euclidean' | 'manhattan' | 'cosine';
export type Linkage = 'single' | 'complete' | 'average' | 'ward';

export interface KMeansParameters {
	n_clusters: number;
}

export interface DBSCANParameters {
	eps: number;
	min_samples: number;
	metric: Metric;
}

export interface AgglomerativeParameters {
	n_clusters?: number | null;
	distance_threshold?: number | null;
	linkage: Linkage;
	metric: Metric;
}

export interface GMMParameters {
	n_clusters: number;
}

export type ClusteringConfiguration =
	| {
			algorithm: 'kmeans';
			parameters: KMeansParameters;
	  }
	| {
			algorithm: 'dbscan';
			parameters: DBSCANParameters;
	  }
	| {
			algorithm: 'agglomerative';
			parameters: AgglomerativeParameters;
	  }
	| {
			algorithm: 'gmm';
			parameters: GMMParameters;
	  };

export interface VisualizationPoint {
	x: number;
	y: number;
}

export interface Ellipse {
	level: string;
	rx: number;
	ry: number;
	opacity: number;
}

export interface GaussianCentroid extends VisualizationPoint {
	angle: number;
	ellipses: Ellipse[];
}

export interface ClusterUser extends VisualizationPoint {
	userId: string;
	assignments: number[] | null;
}

export interface Cluster {
	clusterId: number;
	size: number;
	statistics: Record<string, number>;
	centroid: VisualizationPoint | GaussianCentroid | null;
	users: ClusterUser[];
}

export interface ClusteringMetrics {
	silhouetteScore: number | null;
	daviesBouldinScore: number | null;
	calinskiHarabaszIndex: number | null;
}

export interface Visualization {
	method: string;
	components: number;
	explainedVarianceRatio: number[] | null;
}

export interface ClusteringResult {
	runId: string;
	algorithm: ClusteringAlgorithm;
	parameters: ClusteringConfiguration['parameters'];
	features: string[];
	metrics: ClusteringMetrics;
	clusters: Cluster[];
	visualization: Visualization;
}

export interface CustomerFeature {
	enriched_user_id: string;
	[key: string]: unknown;
}

export type HealthResponse = Record<string, string>;
