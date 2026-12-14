# UCCIS Sign-in Landing Page Fix

After a successful staff sign-in, the app now navigates to `/command-center`.
That route renders the existing `MainCommandDashboard` component, matching the
provided target screenshot (UCCIS City Command & Control / AIS Vessel Overview).

The legacy `/dashboard/*` route also opens the same command-center component.
The separate `/ais` route and the citizen complaint portals remain available.

No backend authentication, MongoDB models, or API endpoints were changed.
