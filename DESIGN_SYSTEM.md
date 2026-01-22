# Gift Tracker Design System

## Color Palette

### Primary Colors (Green) - Actions & Success

- `primary-50`: #f0fdf4 - Very light backgrounds
- `primary-100`: #dcfce7 - Light backgrounds
- `primary-200`: #bbf7d0 - Light borders
- `primary-300`: #86efac - Active input borders
- `primary-400`: #4ade80 - Hover borders, drag-over states
- `primary-500`: #22c55e - Main brand color
- `primary-600`: #16a34a - **Primary action buttons**, checkboxes, completed states
- `primary-700`: #15803d - Button hover states
- `primary-800`: #166534 - Dark accents
- `primary-900`: #14532d - Darkest

**Use For:** Main action buttons, completed states, checkboxes, success indicators, progress bars

### Accent Colors (Blue) - Links & Information

- `accent-50`: #eff6ff - Very light backgrounds
- `accent-100`: #dbeafe - Light backgrounds
- `accent-200`: #bfdbfe - Stats card borders
- `accent-300`: #93c5fd - Hover borders
- `accent-400`: #60a5fa - Active states
- `accent-500`: #3b82f6 - Accent color
- `accent-600`: #2563eb - **Links**, informational badges, drag indicators
- `accent-700`: #1d4ed8 - Link hover states
- `accent-800`: #1e40af - Dark accents
- `accent-900`: #1e3a8a - Darkest

**Use For:** Navigation links, "View all years" links, informational badges, secondary hover states, drag-drop indicators

### Neutral Colors (Slate) - UI Foundation

- `slate-50`: Background for cards, sections
- `slate-100`: Hover states for neutral elements
- `slate-200`: Borders for cards and inputs
- `slate-300`: Secondary borders, inactive states
- `slate-400`: Muted icons
- `slate-500`: Secondary text, captions
- `slate-600`: Body text, labels
- `slate-700`: Secondary buttons, emphasis
- `slate-800`: Headings, important text
- `slate-900`: Maximum contrast text

**Use For:** Text, borders, neutral backgrounds, secondary UI elements

### Utility Colors

- **Danger/Delete**: Use `red-600`, `red-700`, `red-100`
- **Christmas Theme**: Light red accents (red-50, red-100) for seasonal feel

## Typography

### Font Sizes

```
text-xs   → 12px  → Labels, captions, meta info
text-sm   → 14px  → Secondary text, small buttons
text-base → 16px  → Body text (default)
text-lg   → 18px  → Card titles, emphasized text
text-xl   → 20px  → Section headers
text-2xl  → 24px  → Page subheadings
text-3xl  → 30px  → Stats, large numbers
text-4xl  → 36px  → Page titles
text-5xl  → 48px  → Hero titles
```

### Font Weights

```
font-normal   (400) → Body text, descriptions
font-medium   (500) → Subtle emphasis, secondary labels
font-semibold (600) → Buttons, important labels, section headers
font-bold     (700) → Page headings, stats, prices
```

### Typography Hierarchy

- **Page Title**: `text-4xl font-bold text-slate-800`
- **Section Header**: `text-2xl font-bold text-slate-800`
- **Card Title**: `text-lg font-semibold text-slate-800`
- **Body Text**: `text-base text-slate-600`
- **Secondary Text**: `text-sm text-slate-500`
- **Labels**: `text-sm font-semibold text-slate-700`

## Spacing Scale

### Padding/Margins

```
p-2  →  8px   → Tight spacing (small buttons, badges)
p-3  → 12px   → Compact (list items, inline forms)
p-4  → 16px   → Comfortable (cards, buttons)
p-6  → 24px   → Standard section padding
p-8  → 32px   → Large section padding (page containers)
```

### Gap Sizes

```
gap-1  →  4px  → Very tight (icon + text)
gap-2  →  8px  → Tight (button groups)
gap-3  → 12px  → Comfortable (form fields)
gap-4  → 16px  → Spacious (cards in grid)
gap-6  → 24px  → Large (page sections)
gap-8  → 32px  → Extra large (major sections)
```

## Components

### Buttons

#### Primary Button

```jsx
<button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold shadow-md transition-colors">
  Primary Action
</button>
```

#### Secondary Button

```jsx
<button className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 font-medium transition-colors">
  Secondary Action
</button>
```

#### Danger Button

```jsx
<button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold shadow-md transition-colors">
  Delete
</button>
```

#### Ghost Button

```jsx
<button className="px-4 py-2 bg-transparent text-slate-700 rounded-lg hover:bg-slate-100 border-2 border-slate-200 font-medium transition-colors">
  Ghost Action
</button>
```

### Cards

#### Standard Card

```jsx
<div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6">
  {/* Card content */}
</div>
```

#### Interactive Card

```jsx
<div className="bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6 hover:shadow-lg hover:border-primary-400 transition-all">
  {/* Card content */}
</div>
```

#### Completed Item Card

```jsx
<div className="bg-primary-50 rounded-lg border-2 border-primary-300 p-4">
  {/* Completed item */}
</div>
```

### Form Inputs

#### Text Input

```jsx
<input className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500" />
```

#### Active/Editing Input

```jsx
<input className="w-full px-3 py-2 border-2 border-primary-300 rounded-lg focus:outline-none focus:border-primary-500" />
```

#### Select

```jsx
<select className="w-full px-4 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500">
  <option>Option 1</option>
</select>
```

#### Textarea

```jsx
<textarea className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-primary-500 min-h-[200px]"></textarea>
```

### Links

#### Navigation Link

```jsx
<a href="/" className="text-slate-600 hover:text-accent-600 transition-colors">
  Link Text
</a>
```

#### Link with Icon (Breadcrumb)

```jsx
<a
  href="/"
  className="inline-flex items-center text-slate-600 hover:text-accent-600 transition-colors group"
>
  <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform">
    ...
  </svg>
  Back to Home
</a>
```

#### Inline Action Link

```jsx
<a href="/" className="text-accent-600 hover:text-accent-700 underline">
  View Details
</a>
```

### Interactive States

#### Hover States

- Buttons: Background color darkens by 100 shade
- Cards: `hover:shadow-lg hover:border-primary-400`
- Links/Text: `hover:text-primary-700`
- Icons: `group-hover:translate-x-1` or similar

#### Focus States

- All inputs: `focus:outline-none focus:border-primary-500`
- Buttons: Keep visible outline for accessibility

#### Drag & Drop States

- Drag Over: `border-primary-400 bg-primary-50`
- Draggable: `cursor-move`

#### Loading/Disabled States

- Disabled: `disabled:opacity-50 disabled:cursor-not-allowed`
- Loading: Show spinner or "Loading..." text

## Layout Patterns

### Page Container

```jsx
<div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-green-50">
  <div className="max-w-7xl mx-auto px-6 py-8">{/* Page content */}</div>
</div>
```

### Two-Column Layout (Sidebar + Content)

```jsx
<div className="flex gap-8">
  <aside className="w-72 flex-shrink-0">{/* Sidebar */}</aside>
  <main className="flex-1">{/* Main content */}</main>
</div>
```

### Grid Layouts

```jsx
{
  /* Stats Cards */
}
;<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* 4 columns on large, 2 on medium, 1 on small */}
</div>

{
  /* Year Cards */
}
;<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* 3 columns on large, 2 on medium, 1 on small */}
</div>

{
  /* Side-by-Side Sections */
}
;<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  {/* 2 columns on large, 1 on small */}
</div>
```

## Shadows

- `shadow-sm`: Subtle depth (0-1px)
- `shadow-md`: Standard cards (2-4px)
- `shadow-lg`: Hover state cards (4-8px)
- `shadow-xl`: Important elements (8-16px)
- `shadow-2xl`: Modals (16-24px)

## Border Radius

- `rounded`: 4px - Small elements
- `rounded-lg`: 8px - Buttons, inputs, small cards
- `rounded-xl`: 12px - Standard cards
- `rounded-2xl`: 16px - Large cards, hero sections
- `rounded-full`: 9999px - Pills, badges, circles

## Transitions

Standard transition for all interactive elements:

```
transition-colors    → Color changes
transition-all       → Multiple property changes
transition-transform → Position/scale changes
```

Duration: Default (150-200ms) is sufficient for most cases

## Color Usage Guidelines

To maintain visual balance and avoid color fatigue, follow these rules:

### When to Use Primary (Green)

- ✅ Main action buttons ("Add", "Save", "Submit")
- ✅ Completed/success states (checkboxes, progress bars)
- ✅ Positive indicators
- ❌ NOT for all hover states
- ❌ NOT for navigation links

### When to Use Accent (Blue)

- ✅ Navigation and breadcrumb links
- ✅ Informational badges ("CURRENT YEAR")
- ✅ Secondary interactive elements
- ✅ "View details" type links
- ✅ Drag-and-drop indicators
- ❌ NOT for primary action buttons

### When to Use Slate (Neutral)

- ✅ Text (body, headings, labels)
- ✅ Borders and dividers
- ✅ Card backgrounds
- ✅ Secondary/cancel buttons
- ✅ Default states

### Mixing Colors Effectively

- **Hero elements**: Can combine multiple colors (e.g., current year card with green border + blue badge)
- **Cards**: Use 1-2 accent colors max per card
- **Hover states**: Match the element's purpose (blue for links, green for actions)
- **Stats displays**: Vary border colors to add visual interest without overwhelming

## Best Practices

1. **Consistency**: Always use Tailwind utility classes, avoid inline styles
2. **Semantic Colors**: Use primary for actions, accent for navigation, slate for neutrals
3. **Color Balance**: Don't overuse any single accent color - mix primary and accent thoughtfully
4. **Hierarchy**: Maintain clear visual hierarchy with font sizes/weights
5. **Spacing**: Use consistent spacing scale (multiples of 4px)
6. **Accessibility**:
   - Maintain color contrast ratios (WCAG AA minimum)
   - Include focus states for keyboard navigation
   - Use semantic HTML elements
7. **Responsive**: Test all layouts on mobile, tablet, and desktop
8. **Performance**: Use backdrop-blur sparingly, prefer solid backgrounds when possible

## Reusable Components

Use the following components for consistency:

- `<Card>` - Standard card wrapper
- `<Button variant="primary|secondary|danger|ghost">` - Styled buttons

Import these instead of duplicating styles across files.
