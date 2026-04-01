import { Metadata } from 'next';
import DashboardClient from './DashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard | The Hero',
  robots: 'noindex, nofollow', // Para que los buscadores no indexen esta página
};

export default function DashboardPage() {
  return <DashboardClient />;
}