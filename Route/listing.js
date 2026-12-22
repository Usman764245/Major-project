const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const uploadDirectory = path.join(__dirname, "..", "uploads");
const hasCloudinaryCredentials =
  process.env.CLOUD_NAME &&
  process.env.CLOUD_API_KEY &&
  process.env.CLOUD_API_SECRET;
const { storage: cloudinaryStorage } = require("../cloudConfig");
const storage =
  process.env.VERCEL || hasCloudinaryCredentials
    ? cloudinaryStorage
    : multer.diskStorage({
        destination: (req, file, callback) => {
          fs.mkdirSync(uploadDirectory, { recursive: true });
          callback(null, uploadDirectory);
        },
        filename: (req, file, callback) => {
          const extension = path.extname(file.originalname).toLowerCase();
          callback(
            null,
            `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`,
          );
        },
      });

const upload = multer({
  storage,
  fileFilter: (req, file, callback) => {
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    callback(
      allowedTypes.includes(file.mimetype)
        ? null
        : new Error("Only PNG and JPG images are allowed"),
      allowedTypes.includes(file.mimetype),
    );
  },
});
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const listingController = require("../controller/listing");

const { isloggedin, isOwner, validateListing } = require("../middleware");

router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isloggedin,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing),
  );
router.get("/new", isloggedin, (req, res) => {
  res.render("listing/new.ejs");
});

router
  .route("/:id")
  .put(
    isloggedin,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing),
  )
  .get(wrapAsync(listingController.showListing))
  .delete(isloggedin, isOwner, wrapAsync(listingController.destroyListing));

router.get(
  "/:id/edit",
  isloggedin,
  isOwner,
  wrapAsync(listingController.renderEditForm),
);

module.exports = router;
