const mongoose = require('mongoose');

var schema = new mongoose.Schema({
    title : {
        type : String,
        required : [true, 'Title is required.'],
    },
    description : {
        type : String,
        required : [true, 'Description is required.'],
    },
    image : {
        type : String,
        default : ''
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

var whyChooseUsModal = mongoose.model('why_choose_us', schema);


module.exports = whyChooseUsModal;