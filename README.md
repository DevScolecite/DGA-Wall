# DGA Wall

A mobile-first classroom and section wall web app for sharing posts, tasks, announcements, reminders, and files—built with zero-build vanilla HTML, CSS, and JavaScript and backed by **Supabase**.

## Features

- **Wall & Agenda Views:** Switch between a two-column color-coded card grid and a grouped agenda view, with quick status chips (`All`, `To Do`, `Done`, `Due <= 3d`, `Has files`, etc.), live search, and collapsible filters.
- **Card Stacks & Multi-Select:** Select multiple posts on the wall to group them into a stack or batch-delete, and open stacked cards in a dedicated stack view.
- **Due-Date Urgency & Overdue States:** Color-coded due pills and visual styling for upcoming and overdue items, plus a custom date picker.
- **Post Details, Checklist & Comments:** Toggle task completion, react or request clarification, view pinned posts, and post comments.
- **Members, Profile & Avatar Studio:** Browse section members and online statuses, customize your profile and avatar, and access admin tools.
- **Supabase Backend & Storage:** Connects to a Supabase project (REST/API and storage bucket support such as `attachments`), with `index.html` configured to allow `https://*.supabase.co` in its Content Security Policy.
- **Themes & Accessibility:** Light, dark, and system themes, customizable accent colors, and reduced-motion support.

## Project Structure

- `index.html` — Application shell, Content Security Policy (allowing `https://*.supabase.co` for images and connections), fonts, and fallback loader check.
- `app.js` — Client state, Supabase configuration (`SUPA` / `sbCfg`) and storage helpers, wall/agenda/member/profile/admin views, filtering, card stacking, and interactions.
- `style.css` — Responsive styles, card and stack layouts, custom controls, themes, and animations.

## Supabase Setup & Running Locally

1. Configure your Supabase project credentials in `app.js` (`SUPA.url` and `SUPA.key`) or through the app's connection flow.
2. Serve the repository over any static HTTP server:

```bash
# Python
python3 -m http.server 8080

# Node (npx)
npx serve .
