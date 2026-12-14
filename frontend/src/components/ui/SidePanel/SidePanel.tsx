import { useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import {
	PanelLeftClose,
	PanelLeftOpen,
	PanelRightClose,
	PanelRightOpen,
} from 'lucide-react';
import clsx from 'clsx';

import { Button } from '../Button/Button';

// Types
interface SidePanelProps extends HTMLAttributes<HTMLElement> {
	position?: 'left' | 'right';
	collapsed?: boolean;
	onToggle?: () => void;
	expandedWidth?: number;
	collapsedWidth?: number;
	header?: ReactNode;
	footer?: ReactNode;
	children: ReactNode;
}

// Styles
const baseStyles = clsx(
	'flex min-h-0 shrink-0 flex-col overflow-hidden',
	'bg-surface text-foreground',
	'transition-[width,top,height] duration-200 ease-out',
	'motion-reduce:transition-none',
	'transition-[width] duration-slow ease-standard',
);

// Component
export function SidePanel({
	position = 'left',
	collapsed = false,
	onToggle,
	expandedWidth = 256,
	collapsedWidth = 64,
	header,
	footer,
	children,
	className,
	style,
	...rest
}: SidePanelProps) {
	const contentId = useId();

	const ToggleIcon =
		position === 'left'
			? collapsed
				? PanelLeftOpen
				: PanelLeftClose
			: collapsed
				? PanelRightOpen
				: PanelRightClose;

	return (
		<aside
			{...rest}
			style={{
				...style,
				width: collapsed ? collapsedWidth : expandedWidth,
			}}
			className={clsx(
				baseStyles,
				position === 'left'
					? 'order-first border-r border-border-default'
					: 'order-last border-l border-border-default',
				className,
			)}
		>
			<div
				className={clsx(
					'flex min-h-16 shrink-0 items-center gap-2',
					'border-b border-border-default px-3',
					collapsed ? 'justify-center' : 'justify-between',
					position === 'right' && 'flex-row-reverse',
				)}
			>
				{!collapsed && <div className="min-w-0 flex-1">{header}</div>}

				{onToggle && (
					<Button
						appearance="subtle"
						size="sm"
						compact
						icon={ToggleIcon}
						onClick={onToggle}
						aria-expanded={!collapsed}
						aria-controls={contentId}
						aria-label={collapsed ? 'Expand panel' : 'Collapse panel'}
						title={collapsed ? 'Expand panel' : 'Collapse panel'}
					/>
				)}
			</div>

			<div id={contentId} className="min-h-0 flex-1 overflow-y-auto">
				{children}
			</div>

			{footer && (
				<div className="shrink-0 border-t border-border-default px-4 py-3">
					{footer}
				</div>
			)}
		</aside>
	);
}
