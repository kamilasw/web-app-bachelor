import { mlService } from '../supabase/functions/_shared/services/mlService.ts';

const health = await mlService.getHealth();

console.log(JSON.stringify(health, null, 2));

if (Deno.args.includes('--features')) {
	const features = await mlService.getFeatures();
	console.log(`Retrieved ${features.length} customer records.`);
}

if (Deno.args.includes('--run')) {
	const result = await mlService.runClustering({
		algorithm: 'kmeans',
		parameters: {
			n_clusters: 3,
		},
	});
	console.log({
		runId: result.runId,
		algorithm: result.algorithm,
		clusters: result.clusters.length,
		metrics: result.metrics,
	});
}
