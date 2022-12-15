import prisma from '../../../lib/prisma';

export default async function handle(req, res) {
  const { id } = req.query;

  if (req.method == 'PUT') {
    const post = await prisma.todo.update({
      where: { id: Number(id) },
      data: { completed: true },
    });
    return res.json(post);
  } else if (req.method == 'DELETE') {
    const post = await prisma.todo.delete({
      where: {
        id: Number(id),
      },
    });
    return res.json(post);
  }
}
