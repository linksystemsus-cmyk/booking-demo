# Driveside (clickable demo)

Help that actually shows up: a driver asks, a mechanic answers with a time and price, and the job moves to the next mechanic if that one passes, cancels or goes quiet.

This is a demo, not the product. Mechanics, prices and times are made up. There is no server, login, real dispatch, texting, calling or payment. State lives in the browser's localStorage. Map tiles come from OpenStreetMap; the preset routes were precomputed with OSRM.

- On a phone, switch between "Driver app" and "Mechanic app" at the top. On a wide screen both phones show side by side.
- Install: Safari > Share > Add to Home Screen (iPhone), or Chrome menu > Install app (Android).
- Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000

Files: `app.js` (all screens and the handoff logic), `style.css`, `routes.js`, `sw.js` and `manifest.webmanifest` (installable web app).

What a real v1 still needs: accounts for mechanics, a backend that shares requests between phones, push notifications, real location updates, and payments.
