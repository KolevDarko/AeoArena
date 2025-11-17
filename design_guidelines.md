# AEO Arena Design Guidelines

## Design Approach
**System-Based Approach** inspired by Linear, Vercel Dashboard, and modern SaaS analytics platforms. This utility-focused application prioritizes data clarity, efficient workflows, and professional aesthetics suitable for business users monitoring AI search visibility.

---

## Core Design Elements

### A. Typography
**Primary Font:** Inter (Google Fonts)
**Accent Font:** JetBrains Mono (for query text and URLs)

**Hierarchy:**
- Page Titles: text-3xl font-bold
- Section Headers: text-xl font-semibold
- Card Titles: text-lg font-medium
- Body Text: text-base font-normal
- Helper Text: text-sm text-gray-600
- Code/URLs: text-sm font-mono
- Metrics/Stats: text-2xl font-bold tabular-nums

### B. Layout System
**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-4 to p-8
- Section spacing: space-y-6 to space-y-8
- Card gaps: gap-4 to gap-6
- Container max-width: max-w-7xl

**Grid Patterns:**
- Dashboard: Single column with nested grids
- Results Comparison: 3-column grid (lg:grid-cols-3) for AI provider results
- Query Cards: 2-column on tablet (md:grid-cols-2), single on mobile

---

## C. Component Library

### Navigation & Layout
**Top Navigation Bar:**
- Fixed header with logo left, navigation center, user profile right
- Height: h-16
- Sticky positioning with subtle border-b

**Sidebar (Dashboard):**
- Width: w-64
- Sections: Dashboard, Queries, Results, History, Settings
- Active state with left border accent indicator

### Core Components

**Query Input Card:**
- Rounded border card (rounded-lg border)
- Numbered list (1-10) with text inputs
- Website URL field prominently placed at top
- "Run Analysis" primary CTA button
- Character count indicators for each query

**Results Comparison Grid:**
- 3 equal-width columns for OpenAI, Anthropic, Gemini
- Provider logo/name header for each column
- Scrollable response containers with max-height
- URL detection highlighting (bold + underline when found)
- Visibility status badges at top of each column

**Visibility Status Indicators:**
- Present: Green badge with checkmark icon
- Absent: Gray badge with minus icon
- Badges: Pill-shaped, text-xs font-medium, px-3 py-1

**History Table:**
- Clean data table with alternating row backgrounds
- Columns: Date, Query, URLs Found (0-3), View Details link
- Sortable headers
- Pagination at bottom (showing 10-20 per page)

**Dashboard Stats Cards:**
- Grid of 4 metric cards (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Each card: Large number (text-3xl), label below, trend indicator
- Metrics: Total Queries, Avg. Visibility Rate, Last Scan, Active Monitors

### Forms & Inputs
**Text Inputs:**
- Border style with focus ring
- Height: h-10 to h-12
- Placeholder text in gray
- Label above input (text-sm font-medium)

**Buttons:**
- Primary: Solid background, rounded-md, px-6 py-2.5, font-medium
- Secondary: Border style with transparent background
- Icon buttons: Square, p-2, rounded-md

### Data Display
**Response Cards:**
- White background with border
- Provider icon/logo top-left (h-6 w-6)
- Response text in prose format
- URL highlights in monospace font with background tint
- Expand/collapse for long responses

**Empty States:**
- Centered icon (h-12 w-12)
- Heading below icon
- Descriptive text
- Primary action button

---

## D. Animation
Minimal, purposeful motion:
- Smooth transitions on hover (transition-all duration-200)
- Fade-in for loading states
- Slide-in for modals/drawers
- No decorative scroll animations

---

## Images

### Landing Page Hero (if pre-auth)
**Hero Image:** Abstract dashboard visualization or AI network graphic showing data flowing between nodes
- Placement: Right side of hero section (50% width on desktop)
- Style: Modern illustration or 3D render with gradient overlays
- Purpose: Communicate AI monitoring concept visually

**Dashboard Screenshots:**
- 2-3 product screenshots showing the platform in action
- Placement: Features section below hero
- Show actual interface elements (comparison view, query list)

### Provider Logos
- OpenAI, Anthropic, Google Gemini logos
- Display in results columns and comparison tables
- Size: h-6 w-auto, grayscale with color on hover

**Note:** Dashboard sections focus on data clarity over imagery. Use icons from Heroicons for UI elements throughout.