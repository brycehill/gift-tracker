import prisma from '../../../../../lib/prisma';

export default async function Home({ params }) {
  const { recipientId } = params;
  const gifts = await prisma.gift.findMany({
    where: {
      recipientId: Number(recipientId),
      collectionId: Number(params.id),
    },
  });

  const noGifts = !gifts.length;

  const total = gifts.reduce((total, { price }) => total + Number(price), 0);

  return noGifts ? (
    <span className="text-sm">(no gifts)</span>
  ) : (
    <>
      <ul className="flex-1">
        {gifts.map((gift) => (
          <li key={gift.id} className="grid grid-cols-3 gap-4">
            <span className="hover:border-neutral-200 border-transparent border divide-y px-1 py-2 rounded mb-1">
              {gift.name}
            </span>{' '}
            <span className="hover:border-neutral-200 border-transparent border divide-y px-1 py-2 rounded mb-1">
              ${gift.price}.00
            </span>
            <span className="hidden hover:block cursor">
              <span>edit</span> <span>(X)</span>
            </span>
          </li>
        ))}
      </ul>
      <hr className="my-2" />
      <div className="grid grid-cols-2 gap-4 text-l font-semibold">
        Total: <span>${total}</span>
      </div>
    </>
  );
}
