import { useState } from 'react';
import Link from 'next/link';
import prisma from '../lib/prisma';

export const getServerSideProps = async () => {
  const collections = await prisma.collection.findMany();
  return {
    props: { collections },
  };
};

export default function Home(props) {
  const [isAddingYear, setIsAddingYear] = useState(false);
  const [collections, setCollections] = useState(props.collections);

  const handleClick = async () => {
    const newYear = prompt('Enter a year');

    setIsAddingYear(true);
    const res = await fetch('/api/year', {
      method: 'POST',
      body: JSON.stringify({ name: newYear }),
    });

    const newCollection = await res.json();
    setCollections((c) => [...c, newCollection]);

    setIsAddingYear(false);
  };

  return (
    <div className="m-auto max-w-3xl h-screen py-4">
      <h1 className="text-2xl my-4">Select a year</h1>
      <button className="p-2" onClick={handleClick}>
        +
      </button>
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
  );
}
