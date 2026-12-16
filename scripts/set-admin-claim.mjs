// Usage: GOOGLE_APPLICATION_CREDENTIALS=key.json node scripts/set-admin-claim.mjs admin@example.com
// Grants the `admin` custom claim used by firestore.rules. The user must sign in again afterwards.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/set-admin-claim.mjs <email>');
  process.exit(1);
}
initializeApp({ credential: applicationDefault() });
const user = await getAuth().getUserByEmail(email);
await getAuth().setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin: true });
console.log(`admin claim set for ${email} (${user.uid})`);
