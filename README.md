# NexWell OTA Updates (`Chirag2219/nexwell-ota`)

Permanent OTA update repository for **NexWell** by **Chirago0o**.

- Website: https://lanceroms.patientpenguin1.chatgpt.site
- Telegram: https://t.me/LanceRomsUpdates
- Support / UPI: `chiragdev@ptyes`

## How to Push an Instant Web OTA Update (No APK Reinstall Needed)
1. Upload the updated files inside `www/` (`index.html`, `styles.css`, `app.js`, `services.js`, `i18n.js`, `db.js`).
2. Increase `"bundleVersion"` in `ota-manifest.json` (e.g., `1` → `2`) and update `"changelog"`.
3. Every user's NexWell app will automatically download and apply the new UI/features on startup!

## How to Push a Full APK Update
1. Create a new GitHub Release in this repo and attach `NexWell.apk`.
2. Increase `"apkVersionCode"` and `"apkVersionName"` in `ota-manifest.json`.
