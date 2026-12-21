const mongoose = require('mongoose');

var schema = new mongoose.Schema({
    name : {
        type : String,
        required : [true, 'Name is required.'],
        validate: {
            validator: async function(v) {
                // Ignore the product itself, so that it can be updated without changing its name
                const name = await this.constructor.findOne({ name: v, deleted_at : null, _id : { $ne : this._id } });
                return !name;
            },
            message: `The specified name is already in use.`
        }
    },
    image : {
        type : String,
        default : ''
    },
    images : {
        type : Array,
        default : []
    },
    short_description : {
        type : String,
        required : [true, 'Short description is required.'],
    },
    long_description : {
        type : String,
        required : [true, 'Long Description is required.'],
    },
    code : {
        type : String,
        required : [true, 'Code is required.'],
    },
    dimension : {
        type : String,
        required : [true, 'Dimension is required.'],
    },
    estimated_delivery_days : {
        type : String,
        required : [true, 'Estimate delivery days is required.'],
    },
    parent_category_id : {
        type : String,
        required : [true, 'Parent Category Id is required.'],
        ref : 'categories'
    },
    sub_category_id : {
        type : String,
        required : [true, 'Sub Category Id is required.'],
        ref : 'sub_categories'
    },
    sub_sub_category_id : {
        type : String,
        required : [true, 'Sub Sub Category Id is required.'],
        ref : 'sub_sub_categories'
    },
    material_id : {
        type : [{ type : String, ref : 'materials' }],
        validate : {
            validator : (v) => v.filter(Boolean).length > 0,
            message : 'Material Id is required.'
        }
    },
    color_id : {
        type : [{ type : String, ref : 'colors' }],
        validate : {
            validator : (v) => v.filter(Boolean).length > 0,
            message : 'Color Id is required.'
        }
    },
    slug : {
        type : String,
        required : [true, 'Slug is required.'],
    },
    actual_price : {
        type : Number,
        required : [true, 'Actual Price is required.'],
    },
    sale_price : {
        type : Number,
        required : [true, 'Sale Price is required.'],
    },
    product_type : {
        type : Number,
        required : [true, 'Product Type is required.'],
        enum : [1, 2, 3]  // 1 - Featured 2 - New Arrivals 3 - OnSale
    },
    is_best_seller : {
        type : Boolean,
        required : [true, 'Best Seller is required.'],
    },
    is_top_rated : {
        type : Boolean,
        required : [true, 'Top Rated is required.'],
    },
    order : {
        type : Number,
        default : 1
    },
    status : {
        type : Boolean,
        default : true
    },
    created_at : {
        type : Date,
        default : Date.now
    },
    updated_at : {
        type : Date,
        default : Date.now
    },
    deleted_at : {
        type : Date,
        default : null
    }
});

var productModal = mongoose.model('products', schema);


module.exports = productModal;