# 3D & Animation Engineering Guide

## Core Principles
1. **HTML-First Accessibility**: Never trap headlines, navigation, or case-study content inside WebGL. Every 3D scene layers behind or beside semantic HTML.
2. **No Competing Animation Engines**: GSAP + ScrollTrigger drives scroll timelines; Motion drives component-level enter/exit, spring physics, and drag interactions.
3. **Graceful Degradation**: `SceneCanvas` detects WebGL availability, honors `prefers-reduced-motion`, adapts DPR (`[1, 1.75]`), and renders `SceneFallback` when WebGL is unavailable.
4. **Resource Cleanup**: All GSAP contexts (`gsap.context()`), Lenis RAF loops, event listeners, and Three.js geometries/materials are disposed on unmount.

## Key Modules
- `HeroScene.tsx` + `BrandMonogram.tsx`: Interactive 3D extruded geometric monogram inspired by the ANAN identity, floating orbital rings, wireframe icosahedrons, custom GLSL atmospheric shader backdrop, and pointer-reactive camera rig.
- `TechOrbit.tsx`: 3D orbital constellation representing the engineering stack across 10 domains.
- `ProjectCarousel3D.tsx`: Draggable 3D perspective card deck with drag momentum, spring snapping, depth stacking, keyboard arrow navigation, and touch swipe.
- `ContactScene.tsx`: Subtle reactive 3D geometry for the contact & inquiry flow.
- `CustomCursor.tsx`: Desktop-only pointer follower reacting to `data-cursor` attributes (`hover`, `view-project`, `drag`, `explore`, `open-link`, `contact`, `book-meeting`). Disabled automatically on coarse pointers (`(pointer: coarse)`) and reduced motion.
