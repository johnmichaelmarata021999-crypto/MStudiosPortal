# M Studios Portal Assets

Place your custom bootloader animation and studio branding assets in this directory:

- `m-studios-bootloader.mp4` — Custom full-screen bootloader animation (also supports `.webm`, `.gif`, or Lottie `.json` when configured in `src/utils/defaults.ts` or Admin Appearance Settings).
- `logo.png` — Optional custom M Studios logo mark.
- `favicon.png` — Optional browser favicon.

If `m-studios-bootloader.mp4` is not present yet, `MStudiosBootloader` automatically skips playback gracefully so visitors never experience a stalled loading screen.
