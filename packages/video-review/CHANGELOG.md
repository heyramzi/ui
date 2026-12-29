# Changelog

## [1.2.5](https://github.com/heyramzi/ui/compare/review-v1.2.4...review-v1.2.5) (2026-12-28)

### Bug Fixes

* fix(ui): components work again on iPhones before iOS 16 and Chrome before 110 (TSK-5159)


## [1.2.4](https://github.com/heyramzi/ui/compare/review-v1.2.3...review-v1.2.4) (2026-12-28)

### Bug Fixes

* fix(review): hover styles stay off touch screens (TSK-5109)


## [1.2.3](https://github.com/heyramzi/ui/compare/review-v1.2.2...review-v1.2.3) (2026-12-24)

### Bug Fixes

* fix(review): the expand button shows on touch, and hover styles stay off a tap (TSK-5090)


## [1.2.2](https://github.com/heyramzi/ui/compare/review-v1.2.1...review-v1.2.2) (2026-12-21)

### Bug Fixes

* fix(review): the publish build types .svelte imports again (TSK-4006)


## [1.2.1](https://github.com/heyramzi/ui/compare/review-v1.2.0...review-v1.2.1) (2026-12-21)

### Bug Fixes

* fix(deps): TypeScript 7 checks Svelte through the content mapper (TSK-4762)


## [1.2.0](https://github.com/heyramzi/ui/compare/review-v1.1.5...review-v1.2.0) (2026-12-09)

### Features

* feat(review): compare and restore kept finals side by side (TSK-4252)

### Bug Fixes

* fix(review): step through versions with arrows, not a native select (TSK-4252)
* fix(review): shoot.sh screenshots through Orca, not ego-browser (TSK-3552)
* fix(deps): every dependency to latest, @xyflow/svelte 2 and jsdom 31 (TSK-3088)


## [1.1.5](https://github.com/heyramzi/ui/compare/review-v1.1.4...review-v1.1.5) (2026-11-16)

### Bug Fixes

* fix(deps): @heyramzi/utils 1.18.1, so events tracked before Umami loads are sent (TSK-2615)


## [1.1.4](https://github.com/heyramzi/ui/compare/review-v1.1.3...review-v1.1.4) (2026-11-11)

### Bug Fixes

* fix(security): the review handler refuses a Host that isn't localhost (TSK-2491)


## [1.1.3](https://github.com/heyramzi/ui/compare/review-v1.1.2...review-v1.1.3) (2026-11-10)

### Bug Fixes

* fix(review): the dev plugin reads studio.css from upsys/packages/studio (TSK-2282)


## [1.1.2](https://github.com/heyramzi/ui/compare/review-v1.1.1...review-v1.1.2) (2026-11-09)

### Bug Fixes

* fix(review): act refuses a cross-site write and a dropped upload no longer crashes the server (TSK-2143)
* fix(review): gate Stage and transcript hovers to fine pointers, press scale 0.96 (TSK-1802)


## Unreleased

### Bug Fixes

* fix(review): import `revealTheme` from `@heyramzi/ui/lib/theme-transition.js`, since the `./lib/*.ts` export is gone

## [0.2.0](https://github.com/heyramzi/ui/compare/review-v0.1.0...review-v0.2.0) (2026-10-06)

### Features

* feat: move vibe-kit UI packages here, hub home page, private repo with password


## [0.3.0](https://github.com/heyramzi/ui/compare/review-v0.2.0...review-v0.3.0) (2026-10-07)

### Features

* feat(review): agent dock, layout library, pace pill and a pill radius token
* feat(review): export the placeholder drawing as @heyramzi/review/placeholder

### Bug Fixes

* fix(review): swap the bounce curve for ease-out-quart and ignore the guarded RefMenu image
* fix(review): clear the 872 type errors from the vendored avatar engine and vite config


## [0.3.1](https://github.com/heyramzi/ui/compare/review-v0.3.0...review-v0.3.1) (2026-10-07)

### Bug Fixes

* fix(review): name the pin index in the transcript so the slop gate stops reading it as a list


## [1.0.0](https://github.com/heyramzi/ui/compare/review-v0.3.1...review-v1.0.0) (2026-10-22)

### Features

* feat(review): publish review through the release script
* feat(ui): tasks, charts, slides, editor, onboarding and canvas become subpaths of ui
* feat(ui): agents move into @heyramzi/ui/agents, draw is retired, marketing gets a site page

### Bug Fixes

* fix(ui): raw :hover in canvas, gantt and Segmented only fires where a pointer hovers
* fix(ui): gate raw :hover behind (hover: hover) and (pointer: fine)


## [1.0.1](https://github.com/heyramzi/ui/compare/review-v1.0.0...review-v1.0.1) (2026-10-22)

### Bug Fixes

* fix(review): ship declarations for the root export


## [1.0.2](https://github.com/heyramzi/ui/compare/review-v1.0.1...review-v1.0.2) (2026-10-22)

### Bug Fixes

* fix(review): ship compiled JS for the Node exports


## [1.1.0](https://github.com/heyramzi/ui/compare/review-v1.0.2...review-v1.1.0) (2026-10-23)

### Features

* feat(ui)!: keep UI motion under 300ms; very-slow splits into overlay and loop


## [1.1.1](https://github.com/heyramzi/ui/compare/review-v1.1.0...review-v1.1.1) (2026-10-23)

### Bug Fixes

* fix(review): hover styles only on hover devices, and timeline line heights without units
* fix(review): grab loads from @heyramzi/utils, and the motion fallback matches the 300ms cap

