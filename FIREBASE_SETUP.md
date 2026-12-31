# Firebase setup checklist for LOVE CONNECT

Firebase project: `love-connect-a298f`

## 1. Web app config
The Firebase web app was registered in Firebase Console. The web SDK config still needs to be copied into the app. The project ID and auth domain alone are not enough: the API key, messaging sender ID and app ID must match the registered web app. Never share a Service Account key.

## 2. Authentication
- Enable Authentication > Sign-in method > Email/Password.
- Create the two user accounts manually from Authentication > Users.
- Do not add a public sign-up form to the client.
- Record each user's UID. Do not use email addresses as a substitute for UIDs in Firestore rules.

## 3. Firestore
- Create a Cloud Firestore database.
- Deploy `firestore.rules` from this repository using Firebase CLI (`firebase deploy --only firestore:rules`) or paste the same rules into Firestore > Rules.
- Before publishing the rules, replace `REPLACE_WITH_ALDI_AUTH_UID` and `REPLACE_WITH_MIA_AUTH_UID` with the exact UIDs from Authentication > Users. Until then, access is intentionally denied.

## 4. WebRTC
The first UI scaffold uses a public STUN server only. That is not sufficient to promise reliable LDR calls. Add a TURN provider and use short-lived TURN credentials; never put a permanent TURN secret in public frontend code. For a production implementation, issue ephemeral credentials through a trusted server.

## 5. Hosting
GitHub Pages workflow is in `.github/workflows/pages.yml`. In repository Settings > Pages, select GitHub Actions as the build/deployment source.
