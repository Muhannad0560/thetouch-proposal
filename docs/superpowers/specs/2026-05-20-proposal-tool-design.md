# The Touch — Smart Proposal Tool: Design Spec
**Date:** 2026-05-20
**Owner:** The Touch, Brand Engagement Agency
**Status:** Approved for implementation

---

## 1. Overview

A private web tool for The Touch to build beautiful, visual event proposals — including design concepts, mood images, craft ideas, and vendor budgets — then send clients a branded link to view and approve. Replaces WhatsApp back-and-forth, PDF attachments, and spreadsheet budgets.

**Core loop:** Build proposal (blocks) → Share link → Client views & approves.
**Presentation mode:** Same link, full-screen — use it in meetings on a laptop or projector.

---

## 2. Design Principles

These govern every decision in the build:

1. **Speed over features** — A new proposal must be shareable in under 5 minutes.
2. **Customizable without being complex** — Everything can be changed, nothing *has* to be.
3. **Looks expensive by default** — The default design must impress a Saudi Aramco HR director without any customization effort.
4. **Auto-save always** — No save button. Changes persist automatically.
5. **Mobile-readable, desktop-built** — Builder works on desktop; client view works perfectly on any device.

---

## 3. Users

| User | Role |
|------|------|
| **Owner (you)** | Builds, customizes, and sends proposals |
| **Client** | Views proposal and approves — no account, no install |

---

## 4. Screens

### 4.1 Dashboard
Your home screen. Shows all proposals in a clean card grid:
- Event name + client company
- Event date
- Status badge: `Draft` / `Sent` / `Approved`
- Thumbnail of the cover image (or placeholder)
- Quick actions: Edit · Copy link · Duplicate · Delete

**"+ New Proposal"** button top-right — opens a blank builder instantly.
**"Use Template"** option — pick from saved templates to pre-fill blocks.

### 4.2 Proposal Builder
A block-based editor — drag blocks to reorder, click any block to edit. Think of it like building a page, not filling a form.

**Available blocks:**

| Block | What it does |
|-------|-------------|
| **Cover** | Full-width image with event title, date, venue, guest count overlaid. Image upload via drag-and-drop. |
| **Vision / Concept text** | Rich text area for event narrative, theme description, creative direction. |
| **Design Concept cards** | 2-column grid of cards — each has an image + title + short description. Add up to 8 cards. Used for stage design, entrance, catering concept, photo moments, etc. |
| **Mood Gallery** | 1–3 photo grid for atmosphere/reference images. |
| **Budget Table** | Vendor line items with amounts in SAR. VAT (15%) and total auto-calculated. |
| **Notes / Terms** | Freetext box for deposit terms, deadlines, conditions. |
| **Divider** | Visual spacer between sections. |

**Block interactions:**
- ⠿ Drag handle on the left to reorder
- ✏️ Click anywhere inside a block to edit
- 🗑 Delete icon (appears on hover) to remove a block
- ➕ "Add block" button between every block

**Customization panel (right sidebar or bottom sheet on mobile):**
- Upload your logo (stored in account settings, auto-applied to all proposals)
- Accent color override (defaults to The Touch purple→magenta gradient)
- Show/hide the "Prepared by The Touch" footer line
- Toggle: show VAT as a separate line or roll it into the total

**Proposal-level settings:**
- Proposal title (internal name, not shown to client)
- Client / company name
- Expiry date (optional — proposal link shows "expired" after this date)

### 4.3 Client View (public shareable link)
What the client sees at `yourapp.com/p/[id]`. Read-only, no login.

- Sticky branded header (logo + "Proposal" badge)
- All blocks rendered in order, beautifully
- **▶ Present** button in header — enters presentation mode
- **Approve button** at bottom — records timestamp in `Asia/Riyadh`, shows confirmation inline
- WhatsApp share button (copies the link with a pre-filled message)

### 4.4 Presentation Mode
Full-screen overlay triggered by the **▶ Present** button. Works directly in the browser — no download, no app.

- Black background, The Touch logo top-left
- Each content block becomes a "slide" automatically
- Navigate with ← → arrow keys, or on-screen buttons
- Swipe left/right on touch devices (tablets, phones)
- Slide counter (e.g. "3 / 7")
- **Escape** or ✕ to exit back to proposal view
- Works perfectly when screen-sharing on Zoom/Teams

---

## 5. Customization — What Can Be Changed

| Thing | Where | Effort |
|-------|--------|--------|
| Cover photo | Click the cover block, drag-drop or upload | 5 seconds |
| Event title, date, venue, guests | Click the cover block | 10 seconds |
| Concept card images | Click any card, upload or drag-drop | Per card |
| Concept card text | Click to edit inline | Immediate |
| Block order | Drag the ⠿ handle | Instant |
| Which blocks appear | Delete unwanted blocks, add new ones | Instant |
| Budget line items | Click any row to edit | Immediate |
| Notes / terms text | Click to edit inline | Immediate |
| Accent color | Settings sidebar | One click |
| Logo | Account settings (set once, applies everywhere) | One-time |

**Nothing requires code, nothing requires a designer.**

---

## 6. Data Model

```
Account
  id              string
  logoUrl         string | null
  accentFrom      string   // hex, default #8B20D0
  accentTo        string   // hex, default #C020A0

Proposal
  id              string (nanoid — used in public URL)
  internalTitle   string
  clientName      string
  eventName       string
  eventDate       date
  venue           string
  guestCount      number
  blocks          Block[]  // ordered array
  status          "draft" | "sent" | "approved"
  approvedAt      datetime | null
  expiresAt       date | null
  createdAt       datetime
  updatedAt       datetime

Block (discriminated union by type)
  CoverBlock      { type:"cover", imageUrl, title, date, venue, guests }
  TextBlock       { type:"text", heading, body }
  ConceptsBlock   { type:"concepts", cards: ConceptCard[] }
  GalleryBlock    { type:"gallery", images: string[] }
  BudgetBlock     { type:"budget", items: LineItem[], showVatLine: boolean }
  NotesBlock      { type:"notes", content }
  DividerBlock    { type:"divider" }

ConceptCard     { id, imageUrl, title, description }
LineItem        { id, service, vendor, amountSAR }
```

VAT (15%) and totals computed at render time, not stored.

---

## 7. Business Logic

- **Auto-save:** Debounced 800ms after last edit. "Saved" indicator in header.
- **Shareable URL:** `nanoid(10)` — short, unguessable, URL-safe.
- **Approval:** Sets `status = "approved"`, `approvedAt = now()`. Idempotent (clicking twice does nothing).
- **Duplicate:** Copies all blocks and settings to a new Draft. Useful for similar events.
- **Templates:** Any proposal can be saved as a template. Templates appear in "Use Template" on new proposal flow.
- **Expiry:** If `expiresAt` is set and passed, client sees a polite "This proposal has expired" message instead of the approve button.

---

## 8. Brand & Design Tokens

| Token | Value |
|-------|-------|
| Background | `#12122A` |
| Surface | `#1a1a38` |
| Border | `rgba(255,255,255,0.08)` |
| Default gradient | `#8B20D0 → #C020A0` at 135° |
| Text primary | `#ffffff` |
| Text muted | `rgba(255,255,255,0.45)` |
| Font | Inter (Google Fonts) |
| Border radius (cards) | 12px |
| Border radius (buttons) | 10px |
| Monetary values | `font-variant-numeric: tabular-nums`, non-breaking space before amount |

---

## 9. Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| Framework | **Next.js 14** (App Router) | Server components for public proposal pages (fast load for clients), protected routes for builder |
| Database | **Supabase** (Postgres) | Simple, free tier, real-time for auto-save, built-in auth |
| File storage | **UploadThing** | Simple Next.js integration for image uploads; handles resizing |
| Styling | **Tailwind CSS** | Fast to build, matches design tokens directly |
| Drag-and-drop | **dnd-kit** | Lightweight, accessible block reordering |
| Inline editing | **contentEditable + custom hooks** | No heavy editor library needed |
| Deployment | **Vercel** (free tier) | One-click deploy, edge network fast for KSA clients |
| Auth | **Supabase Auth** (magic link) | You log in once via email link — no password to forget |
| IDs | **nanoid** | Short, URL-safe proposal IDs |

---

## 10. Routes

| Route | Auth | Description |
|-------|------|-------------|
| `/login` | Public | Magic link login for owner |
| `/dashboard` | Protected | Proposal list + New button |
| `/proposals/new` | Protected | Blank builder |
| `/proposals/[id]` | Protected | Edit builder for existing proposal |
| `/settings` | Protected | Logo upload, default accent color |
| `/p/[id]` | Public | Client-facing proposal view |

---

## 11. Ease-of-Use Checklist

Every feature must pass these before being considered done:

- [ ] Can be done without reading documentation
- [ ] Works on a 13" laptop screen in a meeting
- [ ] Mobile-readable (client view) — tested on iPhone Safari
- [ ] No data lost if browser is closed (auto-save)
- [ ] Error messages say what to do, not what went wrong
- [ ] Image upload accepts JPEG, PNG, HEIC (common phone formats)
- [ ] Empty states explain what to do (not just blank)

---

## 12. Out of Scope (v1)

- Online payment / deposit collection
- Email sending (share via WhatsApp link)
- Arabic UI
- PDF export
- Multiple team members / logins
- Client comments or change requests
- Video blocks
- Custom domain per proposal

---

## 13. Success Criteria

- New proposal ready to share in under 5 minutes
- Client can open, scroll, and approve on any device without confusion
- Presentation mode works in a Zoom screen-share without any extras
- Adding a design concept card (image + text) takes under 30 seconds
- You never lose work due to forgetting to save
