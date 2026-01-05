import express from "express";
import passport from "./config/passport.js";
import session from 'express-session';
// import { PrismaSessionStore } from '@quixo3/prisma-session-store';
// import  prismaSession from './lib/prismaSession.js';
// import prisma from './lib/prisma.js';
import 'dotenv/config';

import signupRouter from "./routes/signupRouter.js";
import loginRouter from "./routes/loginRouter.js";
import fileuploadRouter from "./routes/fileuploadRouter.js";
import dashboardRouter from './routes/dashboardRoute.js';
import folderRouter from './routes/folderRouter.js';
import fileDetailsRouter from './routes/fileDetailsRouter.js';

const app = express();

app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000
    },
    secret: 'supersecret',
    resave: false,
    saveUninitialized: false,
  })
);

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());

app.set("view engine", "ejs");

app.get('/', (req, res) => {
  res.render('index');
});
app.use('/signup', signupRouter);
app.use('/login', loginRouter);
app.use('/fileupload', fileuploadRouter);
app.use('/dashboard', dashboardRouter);
app.use('/folder', folderRouter);
app.use('/files', fileDetailsRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('Server is running...');
});