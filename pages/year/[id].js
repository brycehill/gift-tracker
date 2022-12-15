import prisma from '../../lib/prisma';

export const getServerSideProps = async ({ params }) => {
  const collectionId = Number(params.id);
  const recipients = await prisma.recipient.findMany({
    include: {
      gifts: {
        where: {
          collectionId,
        },
      },
    },
  });

  const collection = await prisma.collection.findFirst({
    where: {
      id: collectionId,
    },
  });

  console.log(collection);

  return {
    props: {
      collectionName: collection.name,
      recipients: recipients.map((r) => ({
        ...r,
        gifts: r.gifts.map((g) => ({
          ...g,
          price: Number(g.price),
        })),
        total: r.gifts.reduce((total, g) => {
          return Number(g.price) + total;
        }, 0),
      })),
    },
  };
};

export default function Home(props) {
  const { collectionName, recipients } = props;

  return (
    <section className="max-w-3xl mx-auto py-8">
      <h1>{collectionName}</h1>
      <aside>
        {recipients.map((recipient) => {
          return <div>{recipient.name}</div>;
        })}
      </aside>
      {recipients.map((recipient) => {
        const noGifts = !recipient.gifts.length;

        return (
          <div
            className="mb-4 rounded p-4 border border-neutral-100 bg-white shadow-lg"
            key={recipient.id}
          >
            <h2
              className={`text-2xl mb-2 font-semibold ${
                noGifts && 'text-gray-300'
              }`}
            >
              {recipient.name}{' '}
              <span className="text-sm">{noGifts && '(no gifts)'}</span>
            </h2>

            {noGifts ? null : (
              <>
                <ul className="">
                  {recipient.gifts.map((gift) => (
                    <li key={gift.id} className="grid grid-cols-3 gap-4">
                      <span className="hover:border-neutral-200 border-transparent border divide-y px-1 py-2 rounded mb-1">
                        {gift.name}
                      </span>{' '}
                      <span className="hover:border-neutral-200 border-transparent border divide-y px-1 py-2 rounded mb-1">
                        {gift.price}
                      </span>
                      <span className="hidden hover:block cursor">
                        <span onClick={() => {}}>edit</span>{' '}
                        <span onClick={() => {}}>(X)</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <hr className="my-2" />
                <div className="grid grid-cols-2 gap-4 text-l font-semibold">
                  Total: <span>${recipient.total}</span>
                </div>
              </>
            )}
          </div>
        );
      })}
    </section>
  );
}
