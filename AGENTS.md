# Project notes

- The app is an Expo phone app under `expo/` (iPhone and Android); there is no web app. Why: the user asked for a phone app.
- 3D is drawn only through `Scene3D` from `@/components/three`, following the `expo-3d` skill; read that skill before any change to a 3D scene. Why: other 3D stacks do not run on the phone.
- Portfolio content lives in `expo/lib/profile.ts` and block colours, letters and pile layout in `expo/lib/blocks.ts`; screens read from them and hold no content of their own. Why: one place to update the CV.
- Every `Scene3D` ships a poster per appearance in `expo/assets/`, matching the live scene. Why: Quick view and Expo Go show the poster, not the scene.
