# Arogya Mitra

A mobile-friendly, multilingual medicine-label assistant prototype.

## Included
- English, Hindi and Kannada language selection
- Simple Patient and Pharmacist modes
- Camera/gallery image selection with local preview
- Browser voice playback where supported
- Text history and reminder list
- Safety messaging and responsive mobile layout
- No API keys required to start

## Important safety limitation
This prototype does **not** perform real OCR, identify medicines, interpret prescriptions, or provide medical advice. It previews the selected image locally; it does not upload or save the photo. Users must confirm medicine instructions with a qualified doctor or pharmacist. Reminders are displayed in the app only; no background notifications are sent.

## Run locally
Requires Node.js 20+.
```bash
npm start
```
Open http://localhost:3000

## Run with Docker
```bash
docker compose up --build
```
Open http://localhost:3000. Stop with Ctrl+C or run `docker compose down`.

## Upload to GitHub
1. Create a public repository named `arogya-mitra`.
2. Extract this ZIP.
3. Upload the contents of the `arogya-mitra` folder to the repository root.
4. Commit and confirm `docker-compose.yml`, `Dockerfile`, `server.js` and `public/` are visible.

## Demo flow
Choose a language, switch modes, select an image, use Read aloud, save a text note, and add a reminder.

## Next development step
Connect OCR and translation through a secure backend. Keep keys server-side, show extracted text for user review, and never guess missing dosage or safety information.
