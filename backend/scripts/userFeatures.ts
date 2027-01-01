import { featureService } from '../supabase/functions/_shared/services/featureService.ts';

const result = await featureService.initialize();

if (result === 'created') {
	console.log('Customer features successfully initialized.');
} else {
	console.log('Customer features already exist. Skipping initialization.');
}
