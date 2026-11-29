// Recipient groups, in display order. Only 'Kids' gets the
// Want / Need / Wear / Read category slots.
export const RECIPIENT_GROUPS = ['Kids', 'Immediate Family', 'Extended Family']

export const DEFAULT_GROUP = 'Extended Family'

// Unknown or missing groups fall back to the default so recipients never vanish
export const groupOf = (recipient) =>
  RECIPIENT_GROUPS.includes(recipient.group) ? recipient.group : DEFAULT_GROUP
