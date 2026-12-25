const mongoose = require('mongoose');

var schema = new mongoose.Schema({
    name : {
        type : String,
        required : [true, 'Name is required.'],
    },
    email : {
        type : String,
        required : [true, 'Email is required.'],
    },
    mobile_number : {
        type : String,
        default : ''
    },
    password : {
        type : String,
        required : [true, 'Password is required.'],
    },
    reset_password_token : {
        type : String,
        select : false
    },
    reset_password_expires : {
        type : Date,
        select : false
    },
    gender : {
        type : String,
        default : '',
        enum : ['', 'Male', 'Female']
    },
    address : {
        type : String,
        default : ''
    },
    image : {
        type : String,
        default : ''
    },
    role_type : {
        type : String,
        required : [true, 'Role Type is required.'],
        enum : ['user', 'admin']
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

var userModal = mongoose.model('users', schema);

module.exports = userModal;