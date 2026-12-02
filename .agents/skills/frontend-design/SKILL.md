---
name: frontend-design
description: Design guidelines for crafting a polished, responsive, Bangladesh Railway-inspired UI using Next.js, Tailwind CSS, and shadcn/ui.
---

# Frontend Design Skill

When building pages or UI components in this project, always follow [docs/design/DESIGN_SYSTEM.md](../../../docs/design/DESIGN_SYSTEM.md) and these principles:

1. **Intentional Visual Identity**:
   - Use **Railway Green (`#006A4E`)** as the primary brand color, **Signal Gold (`#D97706`)** for key highlights, and soft slate surfaces (`#F8FAFC` / `#FFFFFF`).
   - Avoid generic unstyled forms or cramped tables; use generous whitespace, clear visual hierarchy, and crisp `1px` borders (`#E2E8F0`).
2. **Domain-Specific Craft**:
   - **Seat Map**: Render seats in a clear `2 + 2` coach aisle grid with unmistakable color + icon/label states (`AVAILABLE`, `SELECTED`, `LOCKED`, `BOOKED`) so it's accessible even for color-blind users.
   - **Digital Ticket**: Style confirmed tickets like a clean, scannable boarding pass with monospace `bookingReference` and print support.
   - **Countdown Timer**: Make the 3-minute seat-lock timer prominent during checkout so users clearly see how much time remains before seats unlock.
3. **Mobile-First & Accessible**:
   - Every table, seat map, and dashboard must work cleanly on mobile viewports (`375px+`) as well as desktop.
   - Use semantic HTML, proper `<label>` elements, keyboard-navigable `shadcn/ui` components, and clear loading skeletons / error alerts.
