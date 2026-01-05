import express from 'express';
const {Router} = express;
const router = Router();
import bcrypt from 'bcrypt';
import prisma from '../lib/prisma.js';

import { body, validationResult } from 'express-validator';

const validations = [
  body('username')
  .trim()
  .notEmpty().withMessage('Email is required')
  .isEmail().withMessage('Must be a valid email address')
  .normalizeEmail(),
  body('password')
  .trim()
  .notEmpty().withMessage('Password is required')
  .isLength({ min: 8 }).withMessage('Password must be atleast 8 characters long')
];

router.get('/', (req, res) => {
  res.render('signup');
});

router.post('/',validations, async (req, res) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { username, password } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { username } });
    if(existingUser) {
      return res.status(400).json({ error: 'User already exists '});
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
      },
    });

    res.redirect('login');
  } catch(err) {
    console.log(err);
    res.status(500).json({ errors: 'Something went wrong' });
  }
})

export default router;