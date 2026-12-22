const listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });
const hasCloudinaryCredentials =
  process.env.CLOUD_NAME &&
  process.env.CLOUD_API_KEY &&
  process.env.CLOUD_API_SECRET;

module.exports.index = async (req, res) => {
  const allListings = await listing.find({});
  res.render("listing/index.ejs", { allListings });
};

module.exports.createListing = async (req, res) => {
  let response = await geocodingClient
    .forwardGeocode({
      query: req.body.listing.location,
      limit: 1,
    })
    .send();

  if (!response.body.features.length) {
    req.flash("error", "Location could not be found");
    return res.redirect("/listings/new");
  }

  const newlisting = new listing(req.body.listing);
  newlisting.owner = req.user._id;
  if (req.file) {
    newlisting.image = hasCloudinaryCredentials
      ? req.file.path
      : `/uploads/${req.file.filename}`;
  }
  newlisting.geometry = response.body.features[0].geometry;
  req.flash("success", "New Listing successfully created!");
  let savedlisting = await newlisting.save();
  console.log(savedlisting);
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listings = await listing.findById(id);
  if (!listings) {
    req.flash("error", "your listing does not exist");
    return res.redirect("/listings");
  }

  res.render("listing/edit.ejs", { listings });
};

module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  const listingData = { ...req.body.listing };

  if (listingData.location) {
    const response = await geocodingClient
      .forwardGeocode({
        query: listingData.location,
        limit: 1,
      })
      .send();

    if (!response.body.features.length) {
      req.flash("error", "Location could not be found");
      return res.redirect(`/listings/${id}/edit`);
    }

    listingData.geometry = response.body.features[0].geometry;
  }

  if (req.file) {
    listingData.image = hasCloudinaryCredentials
      ? req.file.path
      : `/uploads/${req.file.filename}`;
  }

  await listing.findByIdAndUpdate(id, listingData);
  req.flash("success", " Listing successfully edit!");
  res.redirect(`/listings/${id}`);
};

module.exports.showListing = async (req, res) => {
  const { id } = req.params;
  const listings = await listing
    .findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");

  if (!listings) {
    req.flash("error", "your listing does not exist");
    return res.redirect("/listings");
  }

  const coordinates = listings.geometry && listings.geometry.coordinates;
  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    const query = [listings.location, listings.country].filter(Boolean).join(", ");

    if (query) {
      try {
        const response = await geocodingClient
          .forwardGeocode({ query, limit: 1 })
          .send();

        if (response.body.features.length) {
          listings.geometry = response.body.features[0].geometry;
          await listings.save();
        }
      } catch (error) {
        console.error("Map geocoding failed:", error);
      }
    }
  }

  res.render("listing/show.ejs", { listings, mapToken });
};

module.exports.destroyListing = async (req, res) => {
  const { id } = req.params;
  await listing.findByIdAndDelete(id);
  req.flash("success", " Listing successfully Deleted!");
  res.redirect("/listings");
};
