# Release gate — independent audit, December 2026

Decision: conditional go for a first village-season Qualification test, not an unconditional catalog launch. This is a pre-release product, technical and platform review, not a human playtest or revenue projection.

## Evidence
- Previous main (15092a79): 57 authored scenarios, 196 endings, 22 automated suites, mobile and desktop browser checks; GitHub workflow 52485909260. Production archive contains root index.html, assets and Bridge configuration. The current CI also runs a 100-session village matrix (10 possible routes × 10 viewport sizes), blocking every non-local request and verifying persisted outcomes. See the current run for actual results; no passing count is asserted here.
- Strengths: original illustrated cast, clear opening action, four connected chapters, real authored choice conditions and six village endings, local progress, story rewind, mystery investigations, English fallback.
- Corrections: store description counts and scope, compact title spacing, mobile chat heading and a capitalization issue.
- Risks: no real-player retention data, no completed future life seasons, English only, no native Safari/Android/iOS hardware validation, no verified live ad/storage behavior, no platform Qualification results.
- Playgama [submission guide](https://wiki.playgama.com/playgama/submitting-a-game) requires current Bridge SDK version 2.2.0 or later for Qualification, an archive with root index.html, bundled necessary assets, three cover formats and host QA. The first Sandbox confirmation must be ticked personally by the developer. Do not certify a build on someone else’s behalf.
- [Technical requirements](https://wiki.playgama.com/playgama/game-requirements/technical-requirements). Verify pause, mute, storage, rewarded and interstitial flows inside the real host. Local offline fallback is not proof of live ad support.

## Qualification gate
Publish only once official QA passes, the selected ZIP is verified, square/portrait/landscape media are accurate and the developer has personally reviewed and accepted the first-publication confirmation. Catalog approval is not guaranteed; test real session duration and retention before further investment. 
