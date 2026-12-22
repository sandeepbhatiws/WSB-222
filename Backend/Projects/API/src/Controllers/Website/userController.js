const userModal = require("../../Models/User");
const bcrypt = require('bcrypt');
const slugify = require('slugify');
const saltRounds = 10;
var jwt = require('jsonwebtoken');
const { generateUniqueSlug } = require("../../Config/CommonFunctions");
var secretKey = '1234567890'

exports.register = async(request, response) => {
    try {

        var emailCheck = await userModal.findOne({
            email : request.body?.email,
            role_type : 'user',
            deleted_at : null
        })

        if(emailCheck){
            const data = {
                _status : false,
                _message : 'User with same email id is already exist.',
                _data : null
            }

            return response.send(data)
        }

        const dataSave = request.body;

        dataSave.role_type = 'user';

        if(request.body?.password){
            dataSave.password = await bcrypt.hash(request.body.password, saltRounds);
        }

        if(request.body?.name){
            var slug = slugify(request.body?.name, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(userModal, slug);
        }

        if(request?.file){
            dataSave.image = request.file.filename
        }

        userModal(dataSave).save()
        .then(async(result) => {

            var token = await jwt.sign({ userInfo: result }, secretKey);

            const data = {
                _status : true,
                _message : 'Account created succussfully !',
                _token : token,
                _data : result
            }

            return response.send(data)
        })
        .catch((error) => {

            const errorMessages = {};

            for(var i in error.errors){
                errorMessages[i] = error.errors[i].message
            }

            const data = {
                _status : false,
                _message : 'Something went wrong !',
                _error : errorMessages,
                _data : null
            }

            return response.send(data)
        })
    } catch (error) {
        console.log(error)
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : null
        }

        return response.send(data)
    }
}

exports.login = async(request, response) => {

}

exports.viewProfile = async(request, response) => {

}

exports.updatProfile = async(request, response) => {

}

exports.changePassword = async(request, response) => {

}

exports.forgotPassword = async(request, response) => {

}

exports.resetPassword = async(request, response) => {

}