// Meta Business Suite conversations across Facebook and Instagram in equal 30-day periods.
const after = 339;
const paid = 182;

export const salonConversations = {
  before: 105,
  after,
  paid,
  organic: after - paid,
} as const;
