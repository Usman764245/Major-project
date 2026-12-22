const express = require("express");
const router = express.Router({ mergeParams: true });
const ExpressError = require("../utils/expressError");
const wrapAsync = require("../utils/wrapAsync");
const listing = require("../models/listing");
const Review = require("../models/Review");
const expressError = require("../utils/expressError");
const { reviewValidate, isloggedin, isreviewOwner } = require("../middleware");
const reviewController = require("../controller/review");

router.post(
  "/",
  isloggedin,
  reviewValidate,
  wrapAsync(reviewController.createReview),
);

router.delete(
  "/:reviewId",
  isloggedin,
  isreviewOwner,
  wrapAsync(reviewController.destroyReview),
);

module.exports = router;
