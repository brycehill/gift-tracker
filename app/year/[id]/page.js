import prisma from '../../../lib/prisma';

export default async function Home({ params }) {
  const { recipientId } = params;

  return <div>dashboard here, total spent</div>;
}
