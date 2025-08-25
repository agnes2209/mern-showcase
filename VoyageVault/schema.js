const Joi = require('joi');
const Listing = require('./models/listing');

module.exports.Listingschema = Joi.object({
    Listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        price: Joi.number().required().min(0),
        image: Joi.string().allow(null, ''),
        location: Joi.string().required(),
        country: Joi.string().required(),
    }).required()

});

module.exports.Reviewschema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required(),
    }).required(),
});