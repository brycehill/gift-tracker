'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

export default function AddYearButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleClick = async () => {
    const newYear = prompt('Enter a year');

    const res = await fetch('/api/year', {
      method: 'POST',
      body: JSON.stringify({ name: newYear }),
    });

    await res.json();

    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <button disabled={isPending} className="p-2" onClick={handleClick}>
      +
    </button>
  );
}
