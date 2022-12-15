import prisma from '../../../lib/prisma';
import Link from 'next/link';

const getCollectionData = async (collectionId) => {
  const recipients = await prisma.recipient.findMany({
    include: {
      _count: {
        select: {
          gifts: { where: { collectionId } },
        },
      },
    },
  });

  const collection = await prisma.collection.findFirst({
    where: { id: collectionId },
  });

  return {
    collectionName: collection.name,
    recipients,
  };
};

export default async function YearLayout({ children, params }) {
  const { id, recipientId } = params;
  console.log('params', params);
  const { collectionName, recipients } = await getCollectionData(Number(id));

  return (
    <div className="py-8">
      <div className="text-xs mb-4">
        <Link href="/">back</Link>
      </div>
      <Link href={`year/${id}`}>
        <h1 className="text-xl text-bold mb-4">{collectionName}</h1>
      </Link>
      <section className="flex">
        <aside className="w-1/6">
          {recipients.map((recipient) => {
            const noGifts = recipient._count.gifts === 0;
            return (
              <div
                key={recipient.id}
                className={`mb-2 ${noGifts && 'text-red-600'}`}
              >
                <Link href={`year/${id}/recipient/${recipient.id}`}>
                  {recipient.name}
                </Link>{' '}
                <span className="text-xs color-gray-400">
                  ({recipient._count.gifts})
                </span>
              </div>
            );
          })}
        </aside>
        <div>{children}</div>
      </section>
    </div>
  );
}
