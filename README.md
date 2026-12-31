# Tathagata World — Yash Chandra

Cinematic React + TypeScript + Three.js portfolio, inspired by the uploaded 30-second reference. The source combines supplied cinematic visuals with live WebGL effects and an original fully rendered Three.js developer workshop. No full reference video is embedded. The original user-supplied soundtrack is stored separately as an optional audio asset.

## Start
Requires Node.js 22.12+ (Node 24 recommended).

```sh
npm ci
npm run dev
```

Visit the URL printed by Vite. For a production build:
```sh
npm run build
npm run preview
```

## Scene-by-scene analysis and implementation

| Reference time | Observed composition and motion | Website translation |
|---|---|---|
| 0–6 s | Central deity, saffron devotee in foreground, tall pillars and lamps, warm rays and fog, gold serif lettering, animated gold trails surrounding ENTER. Slow camera push. | Supplied clean temple artwork, slow layered zoom, live shader-generated gold particles, real serif HTML title and animated bordered ENTER button, gold transition. |
| 6–16 s | Blue-white energy streaks reveal a snowbound mountain portal. Snowy pines, lanterns, dark blue sky, crystal rings and reflective lake; the camera closes in, ending in a bright blue flash. | Silent isolated portal shot, clean poster fallback, live blue Three.js particles and floating crystal meshes, automatic passage with progress and immediate Continue/Skip controls. Environmental YASH lettering is retained from the clip. |
| 16–22 s | Centered striped royal red and gold circus tent, dark forest, glowing entrance path and tiny performers. Top-left brand, skip link and centered serif CTA; approaching curtains intensify gold sparks. | Still from the clean secondary clip with real heading, CTA, persistent skip and chapter navigation; short isolated camera/curtain transition triggered only by the CTA. |
| 22–30 s | Black-and-gold studio featuring circular wooden platform, small figures, pendant lamps, wireframe elements and moving golden lights; typography shifts to large modern sans-serif at left. Navigation at top; glass cards rise near the bottom. | Real portfolio layout and responsive glass cards, muted supplied workshop loop and live dust. An original optional procedural Three.js workshop adds a wooden stage, floor, velvet backdrop, lamp meshes, miniature developers, desks, computers, lighting, rotating wireframe and drag orbit. |

## Edit your information

Open `src/config.ts`. This is the central website configuration for personal details, skills, experience, project details/URLs, contact and resume link. The supplied email, GitHub, LinkedIn and Sopaan108 URLs are included. Weather and Task Manager detail dialogs work, but their external demo/repo links appear only once supplied. The public GitHub export omits the resume PDF until the owner approves public disclosure. To enable downloading an approved public resume, set `VITE_RESUME_URL` and provide the corresponding file or public URL. Until then, the contact section offers an email request instead.

## Vercel
Import [yashchandra15/3d-Portfolio](https://github.com/yashchandra15/3d-Portfolio) into Vercel and choose the Vite framework. The included configuration uses `npm ci`, `npm run build` and `dist`. Vercel automatically exposes `api/contact.js` as a serverless route. Set these **server-only** environment variables:
- `RESEND_API_KEY` — your own email-service API key.
- `CONTACT_FROM` — a verified sender/domain.
- `CONTACT_TO` — destination email.

Without valid delivery configuration, the form validates inputs and offers an explicitly labeled email draft rather than falsely claiming a message was sent. Add rate limits or CAPTCHA at your deployment edge before advertising the form publicly. Update the open graph image with your absolute production URL for social crawlers if needed.

## Structure

- `src/config.ts`: personal info and links
- `src/App.tsx`: portfolio, navigation, project detail dialogs, scene orchestration
- `src/components/Intro.tsx`: intro scene state machine, skip and chapter navigation
- `src/components/MagicWorld.tsx`: lazy-loaded Three.js renderer, shaders, model, cleanup
- `src/components/ProjectCard.tsx`: accessible glass cards and pointer tilt
- `src/components/ContactForm.tsx`: validation, delivery and email fallback
- `src/styles.css`: responsive visual system, animation, accessibility styling
- `public/visuals/`: compressed authorized source visuals; see asset manifest
- `api/contact.js`: Vercel contact function
- `tests/smoke.mjs`: browser smoke checks

## Accessibility and performance
Real HTML buttons/links, keyboard focus, native modal dialog, scene chapter controls, session-only intro state, mobile layout, OS preference/explicit reduced motion, local fonts, WebGL failure fallback, bounded device-pixel ratio, adaptive particle count, and video or still layers. 3D loads as a separate chunk; scene resources are disposed on unmount. Reduced motion disables video playback and significant animation; intro can always be skipped. The video segments remain silent; optional music uses a single separate audio element, muted/off by default.

## Test

With the production preview running, install a browser using `npx playwright install chromium` and run `npm test`. Alternatively set `CHROMIUM_PATH` to a compatible installed Chromium. The smoke test checks the intro, navigation, model toggle, projects, contact fallback, resume, session, replay, mobile and reduced motion.

## Limitations and next steps
The reference environments are supplied cinematic plates/short video segments, not fully modeled GLB environments. The live procedural workshop is a stylized original interpretation, not a replica of the detailed rendered reference. There are no supplied rigged 3D models, so temple, portal and circus use hybrid visuals/real effects, rather than freely navigable 3D spaces. Mobile uses stills for portal and curtain sequences. No email delivery or public deployment is claimed without user configuration. Before publishing, confirm reuse rights for the supplied imagery and verify personal details/links. 

## Cinematic transition update

The ENTER action now expands an original golden energy ring before the prebuffered portal film becomes visible. The final blue flare dissolves into the circus. The curtain clip starts on the matching circus still and continues until the workshop camera settles; the actual portfolio is pre-mounted (inert and hidden from assistive technology) underneath, then revealed by a layered dissolve. Video ending and playback events, not assumed clip lengths, control the journey; media errors and stalls use animated poster fallbacks, and reduced motion bypasses the films. The short supplied visual segments remain muted; music is handled separately so user controls and scene synchronization never double audio.

## Chapter navigation update

Home, About, Skills, Projects and Contact share one persistent workshop film or live Three.js model. Navigation changes the camera framing and direction of the content slide/dissolve without scrolling through intermediary sections or reloading the work. The optional live model interpolates actual camera positions. Each chapter retains its own scrollable semantic HTML content, and Experience & Certifications is grouped under About. Deep links, browser Back/Forward, next/previous chapters, keyboard controls, reduced motion and the existing intro replay are supported. The reference website remained on its loading screen in the cloud browser, so these camera poses are original interpretations of its persistent-canvas navigation concept.

## Frozen entrance visual refinement

The original portal source is 1280 × 720. The updated 1920 × 1080 H.264 version is a restrained upscale from that source (not a native Full HD render); it preserves the original camera movement and 24 fps. A tracked lettering correction changes the stylized lowercase `y` in the scene to uppercase `Y`. The video is silent, and matching WebP posters support decode failures and reduced-motion mode. A 720p encode is selected once on small, data-saving, slow-network or low-memory devices. The entrance button is a real keyboard-accessible HTML control with a black surface and thin gold border, no orbiting outlines.

### Optional scene-synced soundtrack

The original 30.06 s stereo AAC track from the supplied `3d portfolio(1).mp4` is remuxed without re-encoding into `public/visuals/scene-soundtrack.m4a` (488 KB). No external music is fetched. One persistent audio element is controlled by the accessible music toggle in the intro and portfolio headers; it starts off on each new page load, and its choice persists throughout navigation and replay during that visit. Play is initiated by a user gesture. The cue table in `src/components/useSceneSoundtrack.ts` maps temple (0–6.64s), frozen portal (6.64–14.97s), circus (14.97–18.65s), curtain transition (18.65–21.72s), and workshop (21.72–30.02s). Portal audio follows the actual video clock, pauses during stalls, and corrects drift. The secondary curtain clip follows a matching-length excerpt from the original curtain transition; it is approximate because the visuals are from a different supplied clip. Static scenes loop their own excerpts with short boundary fades; fallback scenes play normal-speed excerpts and resume the appropriate cue on the next scene. Skip and replay reset to the correct cue; music is independent of reduced-motion settings.

### Technology Lab (Skills chapter)

The lab presents 43 technologies in seven selectable workstations. `src/skills.ts` is the centralized category, proficiency, description, icon and project-association source; `src/config.ts` contains the existing and added projects. Labels are qualitative, not percentages. Initial selection is Frontend Development / React.js; category buttons support Arrow keys, Home/End, keyboard activation, and touch. Proficiency filters, skill clicks, hover preview, and the inspector provide related project detail dialogs. On narrow viewports, workstations stack, and selecting a workstation or skill scrolls to the relevant console or inspector.

Evidence: the user-provided `Yash_Chandra_Resume_fullyfinal.pdf` documents the Responsive Web Application Suite, DSA Problem Solving Repository and CrossGuardAI startup prototype, as well as foundational skills; the public [Sopaan108 repository](https://github.com/yashchandra15/sopaan108-study-tracker) confirms Next.js, React, Supabase, PostgreSQL, SQL migrations, authentication/row-level security, responsive layout and Vercel deployment. CrossGuardAI is explicitly a prototype/concept, not a deployed AI model. No repository or live URLs were supplied or found for the other three named projects, so their details work locally without inventing external links. Existing three home featured projects are preserved; the Projects chapter includes the additional three. Main role, backgrounds, intro, music controls and chapter transitions remain unchanged.

The lab uses existing Three.js for the lazy-loaded lightweight hologram. On low-memory, data-saving, narrow, reduced-motion or non-WebGL devices the CSS hologram/connected neural nodes replace the canvas, and reduced-motion mode removes motion. Brand paths are locally vendored from Simple Icons 16.42.0 (CSS3 and VS Code from 11.0.0), with license/disclaimer in `public/skills`. No runtime icon service or new package dependency is required. Technology trademarks are used only to identify the named tools.

### Hero and direct contact refresh

Edit `portfolio.headlines`, `portfolio.intro`, `portfolio.availability`, `portfolio.github`, `portfolio.linkedin` and `portfolio.email` in `src/config.ts`. The four identity headlines rotate every three seconds only on the active Home chapter; their shared grid slot prevents content shift. The site's motion toggle and OS reduced-motion preference pause the rotation; assistive devices get static headline text. The availability indicator is set to the user's requested internship status.

Three contact cards use the user-specified direct links (external profile links open a new tab; Email uses `mailto:`). The contact form remains available; resume download is enabled only when a public resume URL is configured. The LinkedIn brand path was vendored from Simple Icons 11.0.0 with the existing license/disclaimer.

As requested by the portfolio owner, the Technology Lab uses just **Hands-on Experience** and **Familiar**; all previous learning labels were consolidated to Familiar (conceptual familiarity, not advanced expertise or a new project claim). Existing Hands-on levels and project evidence were preserved.
