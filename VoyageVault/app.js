const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Listing = require('./models/listing.js');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const wrapAsync = require('./utils/wrapAsync.js');
const ExpressError = require('./utils/expressError.js');
const { listingschema } = require('./schema.js');
const Review = require('./models/review.js');
const { Reviewschema } = require('./schema.js');


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, 'public')));



const MONGO_URL='mongodb://127.0.0.1:27017/voyagevault';

main().then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('Error connecting to MongoDB:', err);
});
async function main() {
  await mongoose.connect(MONGO_URL);

  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}

const validateListing= async (req, res, next) => {
   let {error}= await listingschema.validateAsync(req.body);
      console.log(error);
      if (error)
      {
        let msg = error.details.map(el => el.message).join(',');
        throw new ExpressError(error, 400);
      }
      else
      {
        next();
      }
    };

//validate review
const validateReview= (req, res, next) => {
   let {error}=Reviewschema.validateAsync(req.body);
      console.log(error);
      if (error)
      {
        let msg = error.details.map(el => el.message).join(',');
        throw new ExpressError(error, 400);
      }
      else
      {
        next();
      }
}
//index route

app.get('/listings',wrapAsync(async (req, res) => {
    const allListings= await Listing.find({});
    res.render('listings/index.ejs',{allListings})   
    }));


// New route
app.get('/listings/new', wrapAsync((req, res) => {
    res.render('listings/new.ejs');
}));

// Show route
app.get("/listings/:id", wrapAsync(async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id).populate('reviews');
    res.render('listings/show.ejs', { listing });
}));

app.post('/listings' ,
  validateListing,
  wrapAsync(async (req,res,next) =>{
     
      const newListing = new Listing(req.body.listing);
      await newListing.save();   
      res.redirect('/listings');
})
);

//edit route

app.get('/listings/:id/edit',wrapAsync(async (req, res) => {
let { id } = req.params;
const listing = await Listing.findById(id);
res.render('listings/edit.ejs', {listing});
}));


//update route
app.put('/listings/:id',
      validateListing,
      wrapAsync(async (req,res) => {
    if (!req.body.listing) 
      {
      throw new ExpressError('Invalid Listing Data', 400);
      }
    let { id } = req.params;
    await Listing.findByIdAndUpdate(id,{... req.body.listing});
    res.redirect(`/listings/${id}`);
}));

//delete route
app.delete('/listings/:id', wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect('/listings');
}));

//review routes
app.post('/listings/:id/reviews',validateReview, wrapAsync(async (req, res) => {
  const { id } = req.params;
  let listing = await Listing.findById(id);
  // Assuming req.body.review contains the review data
  let newReview = new Review(req.body.review);
  listing.reviews.push(newReview);
  await newReview.save();
  await listing.save();
  console.log(newReview);
  res.redirect(`/listings/${id}`);
}));

//delete review
app.delete('/listings/:id/reviews/:reviewId',wrapAsync(async(req,res)=>{
  let {id,reviewId}=req.params;
  await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
  await Review.findByIdAndDelete(reviewId);
  res.redirect(`/listings/${id}`);
}))

app.all('*', (req, res,next) => {
  next(new ExpressError( 404,'Page Not Found'));
});

app.use((err,req, res, next) => {
  let {statusCode=500,message="Something went wrong!"} =err;
  res.render('listings/error.ejs',{message} );
} );




app.listen(3000, () => {
  console.log('Server is running on port 3000');
});