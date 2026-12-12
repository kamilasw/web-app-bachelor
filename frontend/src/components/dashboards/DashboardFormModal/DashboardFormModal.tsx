import { useId, useState } from 'react';
import type { FormEvent } from 'react';

import { Button } from '../../ui/Button/Button';
import { Input } from '../../ui/Input/Input';
import { Modal } from '../../ui/Modal/Modal';

import type { Dashboard, DashboardFormData } from '../../../types/dashboard';

interface DashboardFormModalProps {
	dashboard?: Dashboard;
	onClose: () => void;
	onSubmit: (data: DashboardFormData) => void;
}

export function DashboardFormModal({
	dashboard,
	onClose,
	onSubmit,
}: DashboardFormModalProps) {
	const formId = useId();
	const [name, setName] = useState(dashboard?.name ?? '');

	const trimmedName = name.trim();

	const canSubmit = Boolean(trimmedName) && trimmedName !== dashboard?.name;

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!canSubmit) return;

		onSubmit({ name: trimmedName });
	};

	return (
		<Modal
			open
			title={dashboard ? 'Rename dashboard' : 'New dashboard'}
			onClose={onClose}
			footer={
				<>
					<Button appearance="default" onClick={onClose}>
						Cancel
					</Button>

					<Button
						appearance="primary"
						type="submit"
						form={formId}
						disabled={!canSubmit}
					>
						{dashboard ? 'Save changes' : 'Create dashboard'}
					</Button>
				</>
			}
		>
			<form id={formId} onSubmit={handleSubmit}>
				<Input
					label="Dashboard name"
					placeholder="Enter dashboard name"
					value={name}
					onChange={(event) => setName(event.target.value)}
					required
				/>
			</form>
		</Modal>
	);
}
