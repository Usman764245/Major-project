const mongoose = require("mongoose");
const listing = require("../models/listing");
const initdata = require("./data.js");

Mango_Url = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
  await mongoose.connect(Mango_Url);
}

main()
  .then(() => {
    console.log("connection success to db");
  })
  .catch((err) => {
    console.log(err);
  });

const initDB = async () => {
  await listing.deleteMany({});
  initdata.data = initdata.data.map((obj) => ({
    ...obj,
    owner: "6b166380ebd9766077b4249e",
  }));
  await listing.insertMany(initdata.data);
  console.log("database was inialised");
};

initDB();
