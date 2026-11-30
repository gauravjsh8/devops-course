// import { randomUUID } from "node:crypto";
// import path from "node:path";
// import { Router } from "express";
// import multer from "multer";
// import { requireAuth, requireRole } from "../services/authService";

// export const uploadFolder = path.join(process.cwd(), "uploads");

// const storage = multer.diskStorage({
//   destination: uploadFolder,
//   filename: (_req, file, callback) => {
//     const extension = path.extname(file.originalname).toLowerCase();
//     callback(null, `${randomUUID()}${extension}`);
//   },
// });

// const upload = multer({
//   storage,
//   limits: { fileSize: 2 * 1024 * 1024 },
//   fileFilter: (_req, file, callback) => {
//     const allowed = ["image/jpeg", "image/png", "image/webp"];
//     callback(null, allowed.includes(file.mimetype));
//   },
// });

// const router = Router();

// router.post("/", requireAuth, requireRole("administrator"), (req, res) => {
//   upload.single("photo")(req, res, (error) => {
//     if (error) {
//       res.status(400).json({ message: error.message });
//       return;
//     }
//     if (!req.file) {
//       res
//         .status(400)
//         .json({ message: "Please choose a JPG, PNG or WEBP image (max 2 MB)" });
//       return;
//     }

//     const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
//     res.status(201).json({ url });
//   });
// });

// export default router;
import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { requireAuth, requireRole } from "../services/authService";

// Old photos that were saved on disk before Cloudinary are still served from here
export const uploadFolder = path.join(process.cwd(), "uploads");

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

// Keep the file in memory only. It goes straight to Cloudinary, not to disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (_req, file, callback) => {
    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(new Error("Only JPG, PNG or WEBP images are allowed"));
    }
  },
});

function uploadToCloudinary(buffer: Buffer): Promise<string> {
  // Configure here (not at the top) so the .env values are already loaded
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "hotel-rooms" },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Upload failed"));
        } else {
          resolve(result.secure_url);
        }
      },
    );
    stream.end(buffer);
  });
}

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("administrator"),
  // Read the file and turn multer errors (wrong type, too big) into a 400 message
  (req, res, next) => {
    upload.single("photo")(req, res, (error) => {
      if (error) {
        res.status(400).json({ message: error.message });
        return;
      }
      next();
    });
  },
  async (req, res) => {
    if (!req.file) {
      res.status(400).json({ message: "Please choose an image" });
      return;
    }
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      res.status(500).json({ message: "Image storage is not configured" });
      return;
    }

    try {
      const url = await uploadToCloudinary(req.file.buffer);
      res.status(201).json({ url });
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      res.status(500).json({ message: "Could not upload the image" });
    }
  },
);

export default router;
