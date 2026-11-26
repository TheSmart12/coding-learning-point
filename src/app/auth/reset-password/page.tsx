import type { Metadata } from 'next';
import ResetPasswordForm from './reset-password-form';

export const metadata: Metadata = {
  title: 'Reset Password | CodingLearningPoint',
  description: 'Securely reset your CodingLearningPoint password.',
  referrer: 'no-referrer'
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
