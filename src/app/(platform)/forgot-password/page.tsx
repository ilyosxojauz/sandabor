import { RecoveryForm } from '@/features/auth/RecoveryForm';
import { mailConfigured } from '@/lib/mail';
export default function Page(){return <RecoveryForm mailAvailable={mailConfigured()}/>}
