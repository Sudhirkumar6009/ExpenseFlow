# Admin Panel Dark Theme Conversion Guide

## Completed Updates

### ✅ AdminLayout.tsx
- Updated to glass-dark sidebar with border-gray-700/50
- Added gradient logo background
- Changed text colors to white/gray-300/gray-400
- Added hover effects with glow
- Implemented role-based redirect (Admin → /admin, others → /dashboard)
- Added user info fetching from API

### ✅ useAuth.ts Hook
- Updated login redirect logic based on user role
- Admin users redirect to `/admin`
- Manager/Employee users redirect to `/dashboard`

### ✅ admin/page.tsx (Dashboard)
- Converted all cards to glass-dark with border-gray-700/50
- Updated text colors (white for headings, gray-400 for descriptions)
- Changed stats cards with gradient hover effects
- Updated table styling with dark theme
- Changed status badges to dark theme with opacity

## Dark Theme Color Palette

### Background Colors
```tsx
// Main background
className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"

// Card/Panel background
className="glass-dark" // Predefined in globals.css
// OR
className="bg-gray-800/50 backdrop-blur-xl"
```

### Border Colors
```tsx
// Default border
className="border border-gray-700/50"

// Hover state borders
className="hover:border-blue-500/30"
className="hover:border-green-500/30"
className="hover:border-purple-500/30"
```

### Text Colors
```tsx
// Primary text/headings
className="text-white"

// Secondary text
className="text-gray-300"

// Tertiary text/descriptions
className="text-gray-400"

// Muted text
className="text-gray-500"

// Very muted
className="text-gray-600"

// Gradient text (for main headings)
className="gradient-text-primary" // Defined in globals.css
```

### Status Badge Colors
```tsx
// Approved
className="bg-green-500/20 text-green-400 border border-green-500/30"

// Pending
className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"

// Rejected
className="bg-red-500/20 text-red-400 border border-red-500/30"
```

### Icon Colors
```tsx
// Primary icons (active state)
className="text-blue-500"

// Success icons
className="text-green-500"

// Warning icons
className="text-yellow-500"

// Danger icons
className="text-red-500"

// Purple icons
className="text-purple-500"

// Orange icons
className="text-orange-500"

// Muted icons with opacity
className="text-blue-500 opacity-30"
```

### Button Styles
```tsx
// Primary button
className="bg-blue-600 text-white hover:bg-blue-700"

// Success button
className="bg-green-600 text-white hover:bg-green-700"

// Danger button
className="bg-red-600 text-white hover:bg-red-700"

// Secondary/ghost button
className="border border-gray-700 text-gray-300 hover:bg-white/5"
```

### Input Styles
```tsx
className="bg-gray-800/50 border border-gray-700 text-white placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500"
```

### Modal/Overlay Styles
```tsx
// Modal overlay
className="fixed inset-0 bg-black/75 backdrop-blur-sm"

// Modal content
className="glass-dark rounded-lg border border-gray-700/50"
```

### Table Styles
```tsx
// Table header
className="bg-gray-800/50"

// Table header text
className="text-xs font-medium text-gray-400 uppercase"

// Table row hover
className="hover:bg-white/5"

// Table cell text
className="text-sm text-white" // or text-gray-300
```

## Conversion Patterns

### Card Conversion
```tsx
// OLD
<div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">

// NEW
<div className="glass-dark rounded-lg border border-gray-700/50 p-6 hover:border-blue-500/30 transition-all duration-300">
```

### Heading Conversion
```tsx
// OLD
<h1 className="text-3xl font-bold text-gray-900">

// NEW
<h1 className="text-4xl font-bold">
  <span className="gradient-text-primary">Heading Text</span>
</h1>
```

### Status Badge Conversion
```tsx
// OLD
<span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">

// NEW
<span className="bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full">
```

### Loading Spinner Conversion
```tsx
// OLD
<div className="border-b-2 border-blue-600">

// NEW
<div className="border-b-2 border-blue-500">
```

## Pages Needing Update

### admin/users/page.tsx
- Update all card backgrounds to glass-dark
- Change text colors to white/gray variants
- Update status badges
- Change modal backgrounds
- Update input styles
- Fix button colors

### admin/approval-flows/page.tsx
- Convert card backgrounds
- Update text colors
- Change border colors
- Update status indicators
- Fix modal styling

### admin/company/page.tsx
- Update form card styling
- Change input backgrounds
- Update text colors
- Fix section headers
- Update status display

### admin/expenses/page.tsx
- Convert stats cards
- Update table styling
- Change filter inputs
- Update modal styling
- Fix status badges
- Update approval history styling

## Quick Search & Replace Patterns

1. **Card backgrounds:**
   - Find: `bg-white rounded-lg shadow-sm border border-gray-200`
   - Replace: `glass-dark rounded-lg border border-gray-700/50 hover:border-blue-500/30 transition-all duration-300`

2. **Headings:**
   - Find: `text-gray-900`
   - Replace: `text-white`

3. **Secondary text:**
   - Find: `text-gray-600`
   - Replace: `text-gray-400`

4. **Tertiary text:**
   - Find: `text-gray-500`
   - Replace: `text-gray-500` (can stay or change to `text-gray-600`)

5. **Borders:**
   - Find: `border-gray-200`
   - Replace: `border-gray-700/50`

6. **Table headers:**
   - Find: `bg-gray-50`
   - Replace: `bg-gray-800/50`

7. **Hover states:**
   - Find: `hover:bg-gray-50`
   - Replace: `hover:bg-white/5`

8. **Input backgrounds:**
   - Find: `border-gray-300`
   - Replace: `bg-gray-800/50 border-gray-700 text-white placeholder-gray-500`

9. **Modal overlays:**
   - Find: `bg-black bg-opacity-50`
   - Replace: `bg-black/75 backdrop-blur-sm`

10. **Status badges - Green:**
    - Find: `bg-green-100 text-green-800`
    - Replace: `bg-green-500/20 text-green-400 border border-green-500/30`

11. **Status badges - Yellow:**
    - Find: `bg-yellow-100 text-yellow-800`
    - Replace: `bg-yellow-500/20 text-yellow-400 border border-yellow-500/30`

12. **Status badges - Red:**
    - Find: `bg-red-100 text-red-800`
    - Replace: `bg-red-500/20 text-red-400 border border-red-500/30`

## Testing Checklist

- [ ] All pages render correctly with dark theme
- [ ] Text is readable (good contrast)
- [ ] Hover states work properly
- [ ] Borders are visible but subtle
- [ ] Modals have proper backdrop blur
- [ ] Forms and inputs are styled consistently
- [ ] Status badges are easily distinguishable
- [ ] Loading states use correct colors
- [ ] Icons have appropriate colors
- [ ] Gradients render properly
- [ ] Mobile responsive layout works
- [ ] Role-based redirect functions correctly
- [ ] User info displays in sidebar
