# LOVE CONNECT

Private couples communication app (web/PWA) built with Firebase and WebRTC.

## Current scaffold
- Responsive login and private dashboard UI
- Firebase Email/Password sign-in integration (requires Firebase web config)
- Firestore chat listener and send flow
- Basic WebRTC offer/answer and ICE candidate signaling
- Local camera/microphone controls
- PWA shell

## Required setup before use
1. Register a Firebase Web app and copy the full `firebaseConfig` from Firebase Console.
2. Replace the placeholder values in `index.html`:
   - `PASTE_FIREBASE_API_KEY`
   - `PASTE_MESSAGING_SENDER_ID`
   - `PASTE_FIREBASE_APP_ID`
3. In Firebase Authentication, enable Email/Password and create the two approved user accounts manually. Do not enable public sign-up in the UI.
4. Create a Cloud Firestore database.
5. Apply restrictive Firestore Security Rules before allowing real users. Do not deploy permissive test rules.
6. Configure a TURN service and add its credentials to `rtcConfig.iceServers`. The current STUN-only setup is not reliable across all NAT/firewall combinations.
7. Configure Firebase rules so only the two approved UIDs can read/write messages and call signaling. The UI alone is not an access-control boundary.

## Important limitations
- This is an initial scaffold, not a production-ready secure calling service.
- Firestore chat and call signaling will not work until Firebase is configured and secure rules are deployed.
- Current WebRTC signaling is a minimal starting point and needs hardening (candidate lifecycle, missed calls, cleanup, reconnects, multi-call handling, and TURN).
- GitHub Pages serves the frontend over HTTPS, which is required for camera/microphone access.
- A browser/PWA may not reliably ring when closed; this first version only targets foreground/active app use.

## Deploy
Enable GitHub Pages with **GitHub Actions** as the source. A workflow is included under `.github/workflows/pages.yml`.
