import { ClusterDetails } from '../ClusterDetails/ClusterDetails';
import { CustomerDetails } from '../CustomerDetails/CustomerDetails';

import type { WidgetSelection } from '../../../../types/widget';
import type {
	SegmentationResult,
	UserData,
} from '../../../../types/segmentation';

interface WidgetDetailsProps {
	selection: WidgetSelection;
	result?: SegmentationResult;
	userData?: UserData;
}

export function WidgetDetails({
	selection,
	result,
	userData,
}: WidgetDetailsProps) {
	const cluster = result?.clusters.find(
		(cluster) => cluster.clusterId === selection.clusterId,
	);

	if (!cluster) {
		return (
			<p className="text-sm text-muted">Cluster details are unavailable.</p>
		);
	}

	if (selection.type === 'cluster') {
		return <ClusterDetails cluster={cluster} />;
	}

	const customer = cluster.users.find(
		(user) => user.userId === selection.userId,
	);

	if (!customer) {
		return (
			<p className="text-sm text-muted">Customer details are unavailable.</p>
		);
	}

	const userFeatures = userData?.users.find(
		(user) => user.userId === customer.userId,
	);

	return (
		<CustomerDetails
			customer={customer}
			userFeatures={userFeatures}
			cluster={cluster}
		/>
	);
}
