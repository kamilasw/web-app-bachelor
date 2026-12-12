import { useState } from 'react';
import { X } from 'lucide-react';

import { Modal } from '../../ui/Modal/Modal';
import { Button } from '../../ui/Button/Button';

import { WidgetRenderer } from '../WidgetRenderer/WidgetRenderer';
import { WidgetDetails } from '../details/WidgetDetails/WidgetDetails';

import type { Widget, WidgetSelection } from '../../../types/widget';

import type { SegmentationResult, UserData } from '../../../types/segmentation';

interface WidgetPreviewModalProps {
	widget: Widget;
	result?: SegmentationResult;
	userData?: UserData;
	onClose: () => void;
}

export function WidgetPreviewModal({
	widget,
	result,
	userData,
	onClose,
}: WidgetPreviewModalProps) {
	const [selection, setSelection] = useState<WidgetSelection | null>(null);

	return (
		<Modal
			open
			title={widget.name}
			onClose={onClose}
			footer={<Button onClick={onClose}>Close</Button>}
		>
			{result ? (
				<div className="flex flex-col gap-4">
					<div className="h-80 w-full min-w-0">
						<WidgetRenderer
							widget={widget}
							result={result}
							onSelect={setSelection}
						/>
					</div>

					{widget.type !== 'metric' && (
						<p className="text-center text-sm text-muted">
							Click a data point to view its details.
						</p>
					)}

					{selection && (
						<div className="flex flex-col gap-3 border-t border-border-default pt-4">
							<div className="flex justify-end">
								<Button
									appearance="subtle"
									size="sm"
									compact
									icon={X}
									aria-label="Close details"
									onClick={() => setSelection(null)}
								/>
							</div>

							<WidgetDetails
								selection={selection}
								result={result}
								userData={userData}
							/>
						</div>
					)}
				</div>
			) : (
				<p className="text-sm text-muted">
					Segmentation results are unavailable.
				</p>
			)}
		</Modal>
	);
}
