// Gift categories for Kids. Slot categories hold one gift each;
// list categories (stocking, Christmas Eve) hold any number.
export const SLOT_CATEGORIES = [
  { key: 'want', label: 'Something to Want', short: 'Want', emoji: '✨' },
  { key: 'need', label: 'Something to Need', short: 'Need', emoji: '🎯' },
  { key: 'wear', label: 'Something to Wear', short: 'Wear', emoji: '👕' },
  { key: 'read', label: 'Something to Read', short: 'Read', emoji: '📚' },
]

export const LIST_CATEGORIES = [
  {
    key: 'stocking',
    label: 'Stocking Stuffers',
    short: 'Stocking',
    emoji: '🧦',
    addLabel: 'Add Stocking Stuffer',
  },
  {
    key: 'christmas-eve',
    label: 'Christmas Eve PJs',
    short: 'Christmas Eve',
    emoji: '🎄',
    addLabel: 'Add Christmas Eve Gift',
  },
]

const ALL_CATEGORIES = [...SLOT_CATEGORIES, ...LIST_CATEGORIES]

// Choices for the "Move to" picker on a kid's gift (null key = Other).
// Short labels keep the picker compact on phones.
export const CATEGORY_OPTIONS = [
  ...ALL_CATEGORIES.map((c) => ({
    key: c.key,
    label: `${c.emoji} ${c.short}`,
  })),
  { key: null, label: '🎀 Other' },
]

export const isSlotCategory = (key) =>
  SLOT_CATEGORIES.some((c) => c.key === key)

export const categoryBadge = (key) => {
  const cat = ALL_CATEGORIES.find((c) => c.key === key)
  return cat ? `${cat.emoji} ${cat.short}` : null
}
