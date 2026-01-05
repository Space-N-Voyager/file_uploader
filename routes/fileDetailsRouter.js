import express from 'express';
import isAuthenticated from './auth.js';
import prisma from '../lib/prisma.js';

const router = express.Router();

router.get('/:id', isAuthenticated, async (req, res) => {
  const file = await prisma.file.findUnique({
    where: { id: req.params.id },
  });

  if(!file || file.userId !== req.user.id) {
    return res.status(403).send("Unauthorized");
  }

  res.render("fileDetails", { file });
});

router.get('/:id/download', isAuthenticated, async (req, res) => {
  // const file = await prisma.file.findUnique({
  //   where: { id: req.params.id }
  // });

  // if(!file || file.userId !== req.user.id) {
  //   return res.status(403).send("Unauthorized");
  // }

  // if(!file.path) {
  //   return res.status(500).send("File path missing");
  // }


  // res.download(file.path, file.filename);

  const file = await prisma.file.findUnique({
    where: { id: req.params.id }
  });
  

  if(!file) return res.sendStatus(404);

  res.redirect(file.url);
});

export default router;