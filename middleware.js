const Listing = require("./models/listing");
const { listingSchema, reviewSchema } = require("./schema");
const expressError = require("./utils/expressError");
const Review = require("./models/Review");
module.exports.isloggedin = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl =
      req.method === "GET" || req.method === "HEAD"
        ? req.originalUrl
        : req.params.id
          ? `/listings/${encodeURIComponent(req.params.id)}`
          : "/listings";

    req.flash("error", "user must be logged in for changes!");
    return res.redirect("/login");
  }
  next();
};
module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};
module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    return next(new expressError(404, "listing not found"));
  }
  if (!res.locals.currUser) {
    return next(new expressError(401, "login required"));
  }
  if (!listing.owner._id.equals(res.locals.currUser._id)) {
    req.flash("error", "you have not owner to edit this");
    return next(new expressError(403, "you are not the owner of this listing"));
  }
  next();
};

module.exports.validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    const errMsg = error.details.map((el) => el.message).join(",");
    const ExpressError = require("../utils/expressError");
    throw new ExpressError(400, errMsg);
  } else next();
};
module.exports.reviewValidate = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new expressError(400, error.details[0].message);
  } else next();
};

module.exports.isreviewOwner = async (req, res, next) => {
  let { id, reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if (!review) {
    return next(new expressError(404, "review not found"));
  }
  if (!res.locals.currUser) {
    return next(new expressError(401, "login required"));
  }
  if (!review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "you have not author to delete this");
    return next(new expressError(403, "you are not the author of this review"));
  }
  next();
};
