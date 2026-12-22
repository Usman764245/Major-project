const Review = require("../models/Review");
const listing = require("../models/listing");
module.exports.createReview = async (req, res) => {
  const Listing = await listing.findById(req.params.id);
  if (!Listing) {
    throw new ExpressError(404, "Listing not found");
  }
  const newReview = new Review(req.body.review);
  newReview.author = req.user._id;
  await newReview.save();
  Listing.reviews.push(newReview._id);
  await Listing.save();
  req.flash("success", " review successfully added!");
  res.redirect(`/listings/${Listing._id}`);
};
module.exports.destroyReview = async (req, res) => {
  const { id, reviewId } = req.params;
  await listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);
  req.flash("success", " Review successfully deleted!");
  res.redirect(`/listings/${id}`);
};
