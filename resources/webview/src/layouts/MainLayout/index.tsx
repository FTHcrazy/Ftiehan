import { Outlet } from 'react-router-dom';
import Tabs from '@/components/Tabs';

export default function MainLayout() {
  return (
    <div className="layout">
      <main className="page-content">
        <Outlet />
      </main>

      <Tabs />
    </div>
  );
}