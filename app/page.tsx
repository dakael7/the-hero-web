import { Metadata } from 'next';
import HeroLanding from './HeroLanding';

export const metadata: Metadata = {
  title: 'INICIO | The Hero',
  icons: {
    icon: '/wheel.png',
  },
};

export default function Page() {
  return <HeroLanding />;
}