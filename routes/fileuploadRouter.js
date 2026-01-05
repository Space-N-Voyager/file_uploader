import express from "express";
import isAuthenticated from "./auth.js";
import multer from "multer";
import prisma from "../lib/prisma.js";
// import path from 'path';
// import fs from 'fs';
import cloudinary from "../lib/cloudinary.js";

// const storage = multer.diskStorage({
//   destination: async (req, file, cb) => {
//     try {
//     const { folderId } = req.params;

//     const folder = await prisma.folder.findFirst({
//       where: {
//         id: folderId,
//         userId: req.user.id
//       }
//     });

//     if (!folder) {
//       return cb(new Error("Invalid folder"));
//     }

//     const uploadPath = path.join(
//       "uploads",
//       "users",
//       req.user.id,
//       folderId
//     );

//     fs.mkdirSync(uploadPath, { recursive: true });
//     cb(null, uploadPath);

//   } catch (err) {
//     cb(err);
//   }
//   },
//   filename: function (req, file, cb) {
//     return cb(null, `${Date.now()}-${file.originalname}`);
//   },
// });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});


const router = express.Router();

router.get('/', isAuthenticated, async (req, res) => {
  const folders = await prisma.folder.findMany({
    where: { userId: req.user.id }
  });

  res.render('fileupload', { folders });
});

router.post('/:folderId', isAuthenticated,upload.single('file'), async (req, res) => {
  const { folderId } = req.params;

  if(!req.file) {
    return res.status(400).send("No file uploaded");
  }

  // Validate folder belongs to user
  const folder = await prisma.folder.findFirst({
    where: {
      id: folderId,
      userId: req.user.id
    }
  });

  if(!folder) return res.sendStatus(403);

  // Upload to cloudinary
  const result = await cloudinary.uploader.upload(
    `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
    {
      folder: `users/${req.user.id}/${folderId}`,
      resource_type: "auto"
    }
  );



  await prisma.file.create({
    data: {
      filename: req.file.originalname,
      url: result.secure_url,
      publicId: result.public_id,
      mimetype: req.file.mimetype,
      size: req.file.size,
      userId: req.user.id,
      folderId
    }
  });

  res.redirect('/dashboard');
});

export default router;