import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './Layout';
import Dashboard from '@/pages/Dashboard';
import AddVehicle from '@/pages/AddVehicle';
import SearchBook from '@/pages/SearchBook';
import AdminDashboard from '../pages/AdminDashboard';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'add-vehicle',
        element: <AddVehicle />,
      },
      {
        path: 'search',
        element: <SearchBook />,
      },
      {
        path: 'admin-dashboard',
        element: <AdminDashboard />,
      },
    ],
  },
  {
    path: '*',
    element: <Dashboard />,
  },
]);
