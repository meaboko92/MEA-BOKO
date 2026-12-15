# MEA BOKO Social Video Studio — Algorithm Specification

## Scope
A shared Super App module for preparing vertical short-form video projects for TikTok, Instagram Reels and YouTube Shorts. It is coordinated by MEA BOKO Central AI and uses the master brand system (navy, gold and white) with division accents where appropriate.

## Initial algorithm layer
- Platform export presets (9:16 MP4; duration is a configurable recommendation, not a guarantee of platform acceptance).
- Brief validation for topic, audience, duration and selected destinations.
- Reusable storyboard timing (hook, main story, call to action).
- Explainable editorial quality scoring for opening clarity, story coherence, audio, captions, visual consistency and audience relevance. It does not claim to predict virality.

## Intended user workflow
1. Select a MEA BOKO division or create a general brand project.
2. Enter topic, target audience, language (English, Afaan Oromo or Amharic), source media and desired platforms.
3. Central AI drafts a script, storyboard, caption text, title and hashtags for human review.
4. An approved video-generation/rendering provider produces the video; user reviews the result and rights/consent.
5. Export separate platform-ready versions; user approves each post.
6. Publish only through authorized official platform integrations, or download for manual upload.

## Provider and platform boundaries
This repository change does not create rendered video, connect a video-generation provider, or publish to social accounts. Those require a selected provider, server-side credentials stored as secrets, cost/usage controls, content moderation, upload/storage handling, and official platform OAuth/API permissions. Never put provider secrets or social access tokens in Vite client variables. Do not automate around platform restrictions or promise reach/virality.

## Privacy, safety and rights
- Obtain consent and usage rights for people, voices, music, logos and source footage.
- Label synthetic or altered media where required by law or platform policy.
- Require human approval before generation with paid credits and before publication.
- Provide a way to review and delete source uploads and generated assets under the app's retention policy.
- Do not generate deceptive impersonations, fabricated endorsements or misleading news.
