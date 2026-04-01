import { Metadata } from 'next';
import PrivacyPolicyClient from './PrivacyPolicyClient';

export const metadata: Metadata = {
  title: 'Políticas de Privacidad y Términos de Uso | The Hero',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyClient />;
}