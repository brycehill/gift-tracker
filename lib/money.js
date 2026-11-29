// Money helpers. "Spent" counts only purchased (completed) gifts;
// "planned" counts every gift on the list.

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export const formatMoney = (amount) => currency.format(Number(amount) || 0)

export const moneyTotals = (gifts) =>
  gifts.reduce(
    (acc, gift) => {
      const price = Number(gift.price || 0)
      acc.planned += price
      if (gift.completed) acc.spent += price
      return acc
    },
    { spent: 0, planned: 0 },
  )
