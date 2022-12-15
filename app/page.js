import Link from 'next/link';
import prisma from '../lib/prisma';
import AddYearButton from './components/AddYearButton';

export default async function Home(props) {
  const collections = await prisma.collection.findMany({
    orderBy: { id: 'desc' },
  });

  return (
    <div>
      <h1 className="text-2xl my-4">Select a year</h1>
      <AddYearButton />
      <div className="max-w-xl h-screen py-4">
        {collections.map((c) => (
          <div
            key={c.id}
            className="transition-all flex justify-center content-center rounded border-2 border-green-300 mb-8 hover:bg-green-300 text-2xl text-neutral-600 hover:text-neutral-800 font-bold bg-white"
          >
            <Link
              className="flex justify-center content-center block w-full p-4"
              href={`year/${c.id}`}
            >
              {c.name}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
