# MEA BOKO AI Vision & Document Intelligence

This module is part of the MEA BOKO Central AI brain. The Super App owns the shared AI orchestration. Connected departments and apps may invoke the same authenticated Central AI service; the Coffee Ethiopia app remains a separate application and database and must use its existing isolated Coffee bridge.

## Chat modes in this phase
- General image question
- Document scan / OCR: transcribe visible text, preserve structure and mark uncertain text
- Agreement preparation: extract deal facts and produce an editable draft; all parties must review, and local legal review may be required
- Product photo to listing: describe visible evidence and label unknown specifications as unverified
- Barcode / QR: read legible code content; a code is not proof of authenticity
- Equipment identification: read visible nameplates and list specs that need verification
- Gold visual review: describe visible markings only; a photo cannot certify gold, karat, purity or value

## Security and privacy
- Image upload is currently limited in the chat to 4 MB and supported image MIME types.
- Images are sent through the authenticated Supabase Edge Function to the AI provider. Do not upload passwords, PINs, payment-card data or sensitive identity documents.
- The Edge Function validates image data URL type and length.
- No provider API key is shipped to the browser.
- The AI output is advisory and must not be treated as a verified identity, product authenticity, assay, legal opinion or signed agreement.

## Integration pattern for other MEA BOKO apps
1. Keep each app's existing authentication and data ownership.
2. Invoke the approved Central AI gateway/Edge Function from that app's authenticated backend session.
3. Send only the user's prompt and required image payload; do not send secrets from the client.
4. Tag the request with the app/department identity in the server-side integration layer, and enforce access control there.
5. Keep Coffee Ethiopia on its separate project and existing authenticated bridge. Do not copy Coffee records into the Super App database.
6. Return drafts and extracted data to the originating app for user review before saving or publishing.

## Not included yet
- Durable document storage, OCR job history and access-controlled file records
- Barcode catalogue lookup against a verified product database
- Third-party gold assay provider or instrument integration
- Legal e-signature, identity verification, notarization or automatic contract execution
- Live integrations to all other apps

These require separate provider credentials, data models, privacy controls and tests. Do not present them as connected until implemented and verified.
