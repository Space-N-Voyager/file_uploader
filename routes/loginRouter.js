import express from "express"
const { Router } = express;
const router = Router();

import passport from "../config/passport.js";

router.get('/', (req, res) => {
  res.render('login');
});

router.post('/', passport.authenticate('local', {
  successRedirect: '/dashboard',
  failureRedirect: '/login',
}));

export default router;