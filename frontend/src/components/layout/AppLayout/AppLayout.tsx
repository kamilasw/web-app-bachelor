import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
	House,
	GraphStar,
	LayoutDashboard,
	ChartPie,
	Astroid,
	Settings,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

import { Header } from '../Header/Header';
import { SidePanel } from '../../ui/SidePanel/SidePanel';
import { Avatar } from '../../ui/Avatar/Avatar';
import { Button } from '../../ui/Button/Button';

import { APP_NAME } from '../../../constants/app';

// Types
interface NavigationItem {
	label: string;
	to: string;
	icon: LucideIcon;
	end?: boolean;
}

// Navigation
const items: NavigationItem[] = [
	{
		label: 'Home',
		to: '/',
		icon: House,
		end: true,
	},
	{
		label: 'Segmentation',
		to: '/segmentation',
		icon: GraphStar,
	},
	{
		label: 'Dashboards',
		to: '/dashboards',
		icon: LayoutDashboard,
	},
	{
		label: 'Widgets',
		to: '/widgets',
		icon: ChartPie,
	},
	{
		label: 'AI Chatbot',
		to: '/chatbot',
		icon: Astroid,
	},
];

// Styles
const itemStyles = clsx(
	'flex min-h-10 items-center gap-3',
	'rounded-sm px-3 text-sm font-medium',
	'transition-colors',
	'focus-visible:outline-2 focus-visible:outline-primary',
);

// Component
export function AppLayout() {
	const [collapsed, setCollapsed] = useState(false);
	const navigate = useNavigate();

	return (
		<div className="flex min-h-screen flex-col bg-background">
			<Header
				left={
					<div className="flex items-center gap-2 font-semibold">
						<GraphStar className="size-6 text-primary" />
						{APP_NAME}
					</div>
				}
				right={
					<button onClick={() => navigate('/settings')}>
						<Avatar name="Client" avatarPosition="right" />
					</button>
				}
			/>

			<div className="flex flex-1">
				<SidePanel
					position="left"
					collapsed={collapsed}
					onToggle={() => setCollapsed((previous) => !previous)}
					aria-label="Application sidebar"
					className={clsx(
						'max-md:hidden',
						'sticky top-16 h-[calc(100dvh-4rem)]',
					)}
					footer={
						!collapsed && (
							<Button
								appearance="subtle"
								compact
								size="sm"
								icon={Settings}
								aria-label="Settings"
								onClick={() => navigate('/settings')}
							>
								Settings
							</Button>
						)
					}
				>
					<nav aria-label="Main navigation" className="flex flex-col gap-1 p-2">
						{items.map(({ label, to, icon: Icon, end }) => (
							<NavLink
								key={to}
								to={to}
								end={end}
								title={collapsed ? label : undefined}
								className={({ isActive }) =>
									clsx(
										itemStyles,
										collapsed && 'justify-center',
										isActive
											? 'bg-primary/10 text-primary'
											: 'text-foreground hover:bg-neutral-hover',
									)
								}
							>
								<Icon className="size-5 shrink-0" aria-hidden="true" />

								<span className={collapsed ? 'sr-only' : 'truncate'}>
									{label}
								</span>
							</NavLink>
						))}
					</nav>
				</SidePanel>

				<main className="min-w-0 flex-1 p-6">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
