import { Metadata } from 'next';
import LoginClient from './LoginClient';

export const metadata: Metadata = {
  title: 'Iniciar Sesión | The Hero',
  robots: 'noindex, nofollow',
};

export default function LoginPage() {
  return <LoginClient />;
}