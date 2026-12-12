import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout/AppLayout';
import { Home } from './pages/Home/Home';
import { AuthLayout } from './components/layout/AuthLayout/AuthLayout';
import { Login } from './pages/Login/Login';
import { Register } from './pages/Register/Register';
import { Settings } from './pages/Settings/Settings';
import { Segmentation } from './pages/Segmentation/Segmentation';
import { Widgets } from './pages/Widgets/Widgets';
import { Dashboards } from './pages/Dashboards/Dashboards';
import { Chatbot } from './pages/Chatbot/Chatbot';
import { DashboardDetails } from './pages/DashboardDetails/DashboardDetails';

export default function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route element={<AuthLayout />}>
					<Route path="login" element={<Login />} />
					<Route path="register" element={<Register />} />
				</Route>
				<Route element={<AppLayout />}>
					<Route index element={<Home />} />
					<Route path="segmentation" element={<Segmentation />} />
					<Route path="dashboards" element={<Dashboards />} />
					<Route
						path="dashboards/:dashboardId"
						element={<DashboardDetails />}
					/>
					<Route path="widgets" element={<Widgets />} />
					<Route path="chatbot" element={<Chatbot />} />
					<Route path="settings" element={<Settings />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}
