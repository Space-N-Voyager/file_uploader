import express from 'express';
import isAuthenticated from './auth.js';
import prisma from '../lib/prisma.js';
import fs from 'fs';
import path from 'path';

const router = express.Router();

router.get('/new', isAuthenticated, (req, res) => {
  res.render('createFolder');
});

router.post("/new", isAuthenticated, async (req, res) => {
  // console.log(req.body);
  const { name } = req.body;

  const folder = await prisma.folder.create({
    data: {
      name,
      userId: req.user.id
    }
  });

  const folderPath = path.join(
    'uploads',
    'users',
    req.user.id,
    folder.id
  );

  fs.mkdirSync(folderPath, { recursive: true });

  res.redirect('/dashboard');
});

router.get('/:id',isAuthenticated, async (req, res) => {
  const folderId = req.params.id;

  const folder = await prisma.folder.findUnique({
    where: { id: folderId },
    include: { files: true }
  });

  if(!folder || folder.userId !== req.user.id) {
    return res.status(403).send('Unauthorized');
  }

  res.render('folderFiles', { folder, files: folder.files });
})

export default router;