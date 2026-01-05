import express from 'express';
import isAuthenticated from './auth.js';
import prisma from '../lib/prisma.js';

const router = express.Router();



router.get('/', isAuthenticated, async (req, res) => {
  // console.log(prisma.folder);
  const folders = await prisma.folder.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc"}
  });

  res.render('dashboard', { user: req.user, folders});
});



export default router;