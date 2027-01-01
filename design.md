# Life Hub Frontend Design Guidelines

## Overview
This document outlines the design principles, component structure, and styling guidelines for the Life Hub frontend application.

## Design Philosophy
- **Component-First Architecture**: Build reusable, composable components
- **Global Component Usage**: Prefer existing global components over creating new ones
- **CSS Custom Properties**: Use CSS variables for theming and consistency
- **Dark/Light Mode**: All components must support both themes
- **Responsive Design**: Mobile-first approach with breakpoints
- **Accessibility**: WCAG 2.1 AA compliance

## Color System

> **Mandatory AI Agent Rule**: Before creating or modifying any CSS Module or UI component, read [`.agent/rules/design-tokens.md`](file:///d:/Practical/Life_Hub/.agent/rules/design-tokens.md).

### CSS Custom Properties
All colors are defined in **`src/app/globals.css`** and dynamically overridable at runtime via `/dashboard/settings/variables` (`GlobalSystemSetting.theme_config` → `src/lib/siteTheme.js` → `<style id="site-theme-overrides">`).

#### Semantic Surface & Foreground Pairs (Use These Everywhere)
Always pair each surface with its matching foreground token so both Light Mode, Dark Mode, and custom DB themes stay WCAG-readable:
```css
--background   / --foreground
--card         / --card-foreground
--popover      / --popover-foreground
--sidebar      / --sidebar-foreground
--primary      / --primary-foreground
--secondary    / --secondary-foreground
--muted        / --muted-foreground
--accent       / --accent-foreground
--destructive  / --destructive-foreground
--success      / --success-foreground
--warning      / --warning-foreground
--info         / --info-foreground
--brand-gradient / --on-brand
--border, --input, --ring, --chart-1 .. --chart-6
```

#### Overlay, Media & Glass Tokens
Use these over photography, dark scrims, and dynamic JS-colored icon badges (never `--primary-foreground`, which flips to `#000000` in dark mode):
```css
--overlay-bg       /* standard modal backdrop / scrim */
--overlay-strong   /* heavy dark scrim over imagery */
--on-media         /* always-light text/icons over photos or dark scrims */
--on-media-muted   /* secondary text/icons over photos */
--on-media-surface /* translucent dark backing on photos */
--surface-glass    /* translucent card glass */
```

> **Important**: Never write `.dark` overrides using `--gray-50`..`--gray-900` inside component CSS Modules — `.dark` inverts the grayscale (`--gray-900` becomes `#ffffff`!). Semantic tokens above switch automatically with zero `.dark` blocks needed. Never write `:root` inside component CSS Modules, never use `var(--token, #hex)` fallbacks, and use `color-mix(in srgb, var(--primary) 15%, transparent)` instead of `--primary-rgb` (which does not exist).

### Usage Patterns
```css
/* ✅ Correct - Semantic tokens + color-mix */
.card {
  background: var(--card);
  color: var(--card-foreground);
  border: 1px solid var(--border);
}
.badge {
  background: color-mix(in srgb, var(--primary) 14%, transparent);
  color: var(--primary);
}

/* ❌ Incorrect - Hardcoded colors, fallbacks, or inverted gray dark overrides */
.card { background: #ffffff; color: var(--foreground, #111827); }
.dark .card { background: var(--gray-900); }
```

## Typography

### Font Scale
```css
--text-2xs: 0.6875rem; /* 11px */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */
--text-5xl: 3rem;      /* 48px */
```

### Font Families
Driven dynamically from `src/lib/siteFonts.js` (`GlobalSystemSetting.font_key` / `editorial_font_key`); `layout.jsx` keeps `<body>` free of static `assistant.className` so `globals.css` controls the live body font everywhere:
```css
--font-sans: var(--font-active-sans, var(--font-pick-assistant));
--font-editorial: var(--font-active-editorial, var(--font-pick-instrument-serif));
--font-mono: var(--font-mono-stack); /* ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, ... */
```

### Usage Patterns
```jsx
// Headings
<h1 className="text-[var(--text-3xl)] font-bold text-[var(--text-primary)]">
<h2 className="text-[var(--text-2xl)] font-semibold text-[var(--text-primary)]">

// Body text
<p className="text-[var(--text-base)] text-[var(--text-secondary)]">
<small className="text-[var(--text-sm)] text-[var(--text-tertiary)]">
```

## Spacing System

### Scale
```css
--spacing-unit-1: 0.25rem;   /* 4px */
--spacing-unit-2: 0.5rem;    /* 8px */
--spacing-unit-3: 0.75rem;   /* 12px */
--spacing-unit-4: 1rem;      /* 16px */
--spacing-unit-5: 1.25rem;   /* 20px */
--spacing-unit-6: 1.5rem;    /* 24px */
--spacing-unit-8: 2rem;      /* 32px */
--spacing-unit-10: 2.5rem;   /* 40px */
--spacing-unit-12: 3rem;     /* 48px */
--spacing-unit-16: 4rem;     /* 64px */
--spacing-unit-20: 5rem;     /* 80px */
```

### Usage Patterns
```jsx
// Margins
<div className="m-[var(--spacing-4)]">           // margin: 1rem
<div className="mx-[var(--spacing-6)]">         // margin-x: 1.5rem
<div className="my-[var(--spacing-8)]">         // margin-y: 2rem

// Padding
<div className="p-[var(--spacing-4)]">           // padding: 1rem
<div className="px-[var(--spacing-6)]">         // padding-x: 1.5rem
<div className="py-[var(--spacing-8)]">         // padding-y: 2rem
```

## Border Radius

### Scale
```css
--radius-xs: 2px;                          // Hairline / tiny bars
--radius-sm: calc(var(--radius) - 4px);    // Small
--radius-md: calc(var(--radius) - 2px);    // Medium
--radius-lg: var(--radius);                 // Large (default)
--radius-xl: calc(var(--radius) + 4px);     // Extra large
--radius-2xl: calc(var(--radius) + 8px);   // 2x large
--radius-3xl: calc(var(--radius) + 12px);  // 3x large
--radius-4xl: calc(var(--radius) + 16px);  // 4x large
--radius-full: 9999px;                     // Pills & avatars
```

### Usage Patterns
```jsx
// Border radius
<div className="rounded-[var(--radius-lg)]">        // Default
<div className="rounded-[var(--radius-xl)]">        // Extra large
<div className="rounded-full">                        // Circle
```

## Shadows, Focus Rings & Layout Helpers

### Scale
```css
--shadow-sm: var(--shadow-sm-value);
--shadow-md: var(--shadow-md-value);
--shadow-lg: var(--shadow-lg-value);
--shadow-xl: var(--shadow-xl-value);
--shadow-2xl: var(--shadow-2xl-value);
--focus-ring: 0 0 0 3px color-mix(in srgb, var(--ring) 20%, transparent);
--focus-ring-error: 0 0 0 3px color-mix(in srgb, var(--destructive) 20%, transparent);

--container-max: 1400px;
--container-lg: 1200px;
--container-md: 960px;
--transition-fast: 0.15s ease;
--transition-base: 0.2s ease;
--transition-slow: 0.3s ease;
--z-base: 1;
--z-sticky: 20;
--z-header: 50;
--z-dropdown: 100;
--z-overlay: 900;
--z-modal: 1000;
--z-popover: 1100;
--z-toast: 9999;
```

### Usage Patterns
```jsx
// Shadows
<div className="shadow-[var(--shadow-md)]">   // Medium shadow
<div className="shadow-[var(--shadow-lg)]">   // Large shadow
```

## Component Structure

### Global Components (`src/components/common/`)
**Always check here first before creating new components:**

#### Available Components
- **Buttons**: `components/common/buttons/`
- **Forms**: `components/common/forms/`
- **Table**: `components/common/table/`
- **ConfirmDialog**: `components/common/ConfirmDialog.jsx`
- **ErrorState**: `components/common/ErrorState.jsx`
- **FilterModal**: `components/common/FilterModal.jsx`
- **ImageUpload**: `components/common/ImageUpload.jsx`
- **Loader**: `components/common/Loader.jsx`
- **NotFoundState**: `components/common/NotFoundState.jsx`
- **ProfileImageUpload**: `components/common/ProfileImageUpload.jsx`
- **ThemeToggle**: `components/common/ThemeToggle.jsx`

#### Component Usage Pattern
```jsx
// ✅ Correct - Use existing global component
import { Button } from "@/components/common/buttons/Button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";

// ❌ Incorrect - Create duplicate component
import { MyButton } from "@/components/myButton";
```

### Specialized Components
Only create new components in feature-specific folders when:
1. Global component doesn't exist
2. Feature requires unique, non-reusable UI
3. Component is highly specialized to a specific domain

**Preferred locations:**
- `src/components/dashboard/` - Dashboard-specific components
- `src/components/portfolio/` - Portfolio-specific components
- `src/components/travelspots/` - Travel spots components

## Styling Guidelines

### CSS Modules vs Global CSS
**Use CSS Modules for:**
- Component-specific styles
- Complex layouts
- Feature-specific styling

**Use Global CSS for:**
- Utility classes
- Theme-related styles
- Base styles

### File Organization
```
src/styles/
├── application/          # Application-specific styles
├── auth/                 # Authentication pages
├── common/               # Common styles
├── dashboard/            # Dashboard styles
├── layout/               # Layout styles
├── pages/                # Page-specific styles
├── portfolio/            # Portfolio styles
└── travelspots/          # Travel spots styles
```

### CSS Module Pattern
```css
/* Example: src/styles/dashboard/UserManagement.module.css */
.container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-unit-4);
  padding: var(--spacing-unit-6);
  background-color: var(--card);
  border-radius: var(--radius-lg);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-unit-6);
}

.tableContainer {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}
```

## Dark Mode Implementation

### Automatic Support
All components using CSS custom properties automatically support dark mode.

### Manual Dark Mode (if needed)
```jsx
// ✅ Correct - CSS variables handle dark mode automatically
<div className="bg-[var(--card)] text-[var(--card-foreground)]">

// ❌ Incorrect - Manual dark mode classes
<div className="bg-white dark:bg-black text-gray-800 dark:text-white">
```

### Dark Mode Toggle
Use the existing `ThemeToggle` component:
```jsx
import { ThemeToggle } from "@/components/common/ThemeToggle";

<ThemeToggle />
```

## Responsive Design

### Breakpoints
```jsx
// Mobile-first approach
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
```

### Common Patterns
```jsx
// Responsive spacing
<div className="p-[var(--spacing-4)] md:p-[var(--spacing-6)] lg:p-[var(--spacing-8)]">

// Responsive typography
<h1 className="text-[var(--text-2xl)] md:text-[var(--text-3xl)] lg:text-[var(--text-4xl)]">

// Responsive grid
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
```

## Form Guidelines

### Form Components
Use global form components from `components/common/forms/`:
- Input fields
- Select dropdowns
- Textareas
- Checkboxes
- Radio buttons
- File uploads

### Form Validation
```jsx
// Use react-hook-form with zod validation
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(schema),
});
```

## API Integration

### Redux Toolkit Query
Use RTK Query for API calls:
```jsx
import { useUserListQuery, useUserEditMutation } from "@/services/api/userApi";

function UserManagement() {
  const { data, isLoading, error } = useUserListQuery();
  const [editUser, { isLoading: isEditing }] = useUserEditMutation();
}
```

### Error Handling
```jsx
// Use global ErrorState component
import { ErrorState } from "@/components/common/ErrorState";

if (error) {
  return <ErrorState message="Failed to load users" onRetry={refetch} />;
}
```

## Loading States

### Global Loader
```jsx
import { Loader } from "@/components/common/Loader";

<Loader />
```

### Skeleton Loading
```jsx
// For complex UI, use semantic skeleton tokens (never --gray-*)
<div className="animate-pulse bg-[var(--muted)] h-4 w-full rounded" />
```

## Accessibility

### ARIA Labels
```jsx
<button aria-label="Close modal">✕</button>
<input aria-label="Email address" />
```

### Keyboard Navigation
```jsx
// Ensure all interactive elements are keyboard accessible
<button
  onClick={handleClick}
  onKeyDown={(e) => e.key === 'Enter' && handleClick()}
>
  Click me
</button>
```

### Focus Management
```jsx
// Manage focus for modals and dynamic content
useEffect(() => {
  if (isOpen) {
    modalRef.current?.focus();
  }
}, [isOpen]);
```

## Performance Guidelines

### Code Splitting
```jsx
// Lazy load heavy components
const HeavyComponent = lazy(() => import('./HeavyComponent'));

<Suspense fallback={<Loader />}>
  <HeavyComponent />
</Suspense>
```

### Image Optimization
```jsx
// Use Next.js Image component
import Image from 'next/image';

<Image
  src="/path/to/image.jpg"
  alt="Description"
  width={500}
  height={300}
  priority
/>
```

## Testing Guidelines

### Component Testing
```jsx
// Test components in isolation
import { render, screen } from '@testing-library/react';
import { UserManagement } from './UserManagement';

test('renders user list', () => {
  render(<UserManagement />);
  expect(screen.getByText('Users')).toBeInTheDocument();
});
```

## Best Practices Summary

### ✅ DO
- Use CSS custom properties for all styling
- Leverage existing global components
- Implement dark mode automatically via CSS variables
- Use CSS Modules for component-specific styles
- Follow mobile-first responsive design
- Ensure accessibility compliance
- Use TypeScript for type safety
- Implement proper error handling
- Use loading states for async operations

### ❌ DON'T
- Hardcode colors, `rgb()`, `hsl()`, `white`, `black`, or `var(--token, #hex)` fallbacks
- Add `:root` blocks or redundant inverted `.dark` `--gray-*` overrides inside CSS Modules
- Reference undefined tokens (`--primary-rgb`, `--gray-850`, `--gray-950`, `--destructive-600`)
- Create duplicate global components
- Use manual dark mode classes
- Mix CSS Modules with inline styles unnecessarily
- Ignore mobile responsiveness
- Skip accessibility features
- Use any types
- Ignore error states
- Show unhandled loading states

### Documented Intentional Exceptions
Fixed print/PDF resume templates (`src/styles/portfolio/template/*.css`), user-selected portfolio themes (`src/styles/portfolio/theme/*.css`), physical A4 paper surfaces (`var(--on-media)`), Dracula `<pre>` syntax highlighting in `src/styles/rich-text.css`, and optical sun/moon switch internals in `src/styles/common/ThemeToggle.module.css` are documented exceptions — see [`.agent/rules/design-tokens.md`](file:///d:/Practical/Life_Hub/.agent/rules/design-tokens.md).

## Resources

### Component Library
- Global components: `src/components/common/`
- Dashboard components: `src/components/dashboard/`
- Portfolio components: `src/components/portfolio/`

### Styles
- Global CSS: `src/app/globals.css`
- Component styles: `src/styles/`
- Module styles: `[ComponentName].module.css`

### Documentation
- Component documentation in component files
- API documentation in service files
- This design document for guidelines

## Updating This Document
When adding new components or patterns:
1. Update this document with usage examples
2. Document any new CSS custom properties
3. Add component to appropriate section
4. Include accessibility considerations
5. Note any breaking changes