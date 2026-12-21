const mongoose = require('mongoose');

var schema = new mongoose.Schema({
    name : {
        type : String,
        required : [true, 'Name is required.'],
        validate: {
            validator: async function(v) {
                const name = await this.constructor.findOne({ name: v, deleted_at : null });
                return !name;
            },
            message: `The specified name is already in use.`
        }
    },
    image : {
        type : String,
        default : ''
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
    slug : {
        type : String,
        required : [true, 'Slug is required.'],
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

var subSubCategoryModal = mongoose.model('sub_sub_categories', schema);


module.exports = subSubCategoryModal;