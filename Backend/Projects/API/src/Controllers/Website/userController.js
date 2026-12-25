const userModal = require("../../Models/User");
const bcrypt = require('bcrypt');
const slugify = require('slugify');
const saltRounds = 10;
var jwt = require('jsonwebtoken');
const { generateUniqueSlug } = require("../../Config/CommonFunctions");
var secretKey = '1234567890'
const nodemailer = require("nodemailer");
const crypto = require('crypto');
const resetTokenMinutes = 15;

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
    auth: {
        user: process.env.mail_user,
        pass: process.env.mail_password,
    },
});

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

exports.register = async (request, response) => {
    try {

        var emailCheck = await userModal.findOne({
            email: request.body?.email,
            role_type: 'user',
            deleted_at: null
        })

        if (emailCheck) {
            const data = {
                _status: false,
                _message: 'User with same email id is already exist.',
                _data: null
            }

            return response.send(data)
        }

        const dataSave = request.body;

        dataSave.role_type = 'user';

        if (request.body?.password) {
            dataSave.password = await bcrypt.hash(request.body.password, saltRounds);
        }

        if (request.body?.name) {
            var slug = slugify(request.body?.name, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(userModal, slug);
        }

        if (request?.file) {
            dataSave.image = request.file.filename
        }

        userModal(dataSave).save()
            .then(async (result) => {

                var token = await jwt.sign({ userInfo: result }, secretKey);

                const data = {
                    _status: true,
                    _message: 'Account created successfully !',
                    _token: token,
                    _data: result
                }

                return response.send(data)
            })
            .catch((error) => {

                const errorMessages = {};

                for (var i in error.errors) {
                    errorMessages[i] = error.errors[i].message
                }

                const data = {
                    _status: false,
                    _message: 'Something went wrong !',
                    _error: errorMessages,
                    _data: null
                }

                return response.send(data)
            })
    } catch (error) {
        console.log(error)
        const data = {
            _status: false,
            _message: 'Something went wrong with server !',
            _error: error,
            _data: null
        }

        return response.send(data)
    }
}

exports.login = async (request, response) => {
    try {

        var emailCheck = await userModal.findOne({
            email: request.body?.email,
            role_type: 'user',
            deleted_at: null
        })

        if (!emailCheck) {
            const data = {
                _status: false,
                _message: "Email id dosn't exist.",
                _data: null
            }

            return response.send(data)
        }

        if (request.body?.password) {
            checkPassword = await bcrypt.compare(request.body.password, emailCheck.password);

            if (!checkPassword) {
                const data = {
                    _status: false,
                    _message: "Passwod is incorrect.",
                    _data: null
                }

                return response.send(data)
            }
        }

        if (!emailCheck['status']) {
            const data = {
                _status: false,
                _message: "Your account is inactive. Please contact support.",
                _data: null
            }

            return response.send(data)
        }

        // var token = await jwt.sign({ userInfo: emailCheck }, secretKey);

        // const data = {
        //     _status : true,
        //     _message : 'Login successfully !',
        //     _token : token,
        //     _data : emailCheck
        // }

        // return response.send(data)

        userModal.findOne({
            _id: emailCheck._id
        })
            .then(async (result) => {

                var token = await jwt.sign({ userInfo: result }, secretKey, { expiresIn: 60 * 60 });

                const data = {
                    _status: true,
                    _message: 'Login successfully !',
                    _token: token,
                    _data: result
                }

                return response.send(data)
            })
            .catch((error) => {

                const errorMessages = {};

                for (var i in error.errors) {
                    errorMessages[i] = error.errors[i].message
                }

                const data = {
                    _status: false,
                    _message: 'Something went wrong !',
                    _error: errorMessages,
                    _data: null
                }

                return response.send(data)
            })
    } catch (error) {
        const data = {
            _status: false,
            _message: 'Something went wrong with server !',
            _error: error,
            _data: null
        }

        return response.send(data)
    }
}

exports.viewProfile = async (request, response) => {
    try {
        var userCheck = await userModal.findOne({
            _id: request.decoded.userInfo._id,
            role_type: 'user',
            deleted_at: null
        })

        if (!userCheck['status']) {
            const data = {
                _status: false,
                _message: "Your account is inactive. Please contact support.",
                _data: null
            }

            return response.send(data)
        }

        userModal.findOne({
            _id: request.decoded.userInfo._id
        })
            .then(async (result) => {

                const data = {
                    _status: true,
                    _message: 'Profile fetch',
                    _data: result
                }

                return response.send(data)
            })
            .catch((error) => {

                const errorMessages = {};

                for (var i in error.errors) {
                    errorMessages[i] = error.errors[i].message
                }

                const data = {
                    _status: false,
                    _message: 'Something went wrong !',
                    _error: errorMessages,
                    _data: null
                }

                return response.send(data)
            })
    } catch (error) {
        const data = {
            _status: false,
            _message: 'Something went wrong with server !',
            _error: error,
            _data: null
        }

        return response.send(data)
    }
}

exports.updatProfile = async (request, response) => {
    try {
        var userId = request.decoded.userInfo._id;

        var userCheck = await userModal.findOne({
            _id: userId,
            role_type: 'user',
            deleted_at: null
        })

        if (!userCheck) {
            const data = {
                _status: false,
                _message: "User not found.",
                _data: null
            }

            return response.send(data)
        }

        if (!userCheck['status']) {
            const data = {
                _status: false,
                _message: "Your account is inactive. Please contact support.",
                _data: null
            }

            return response.send(data)
        }

        // Only these fields can be changed from the profile.
        // role_type, status, password etc. must never be taken from the request body.
        const allowedFields = ['name', 'email', 'mobile_number', 'gender', 'address'];
        const dataSave = {};

        for (var field of allowedFields) {
            if (request.body?.[field] !== undefined) {
                dataSave[field] = request.body[field];
            }
        }

        if (dataSave.email && dataSave.email != userCheck.email) {
            var emailCheck = await userModal.findOne({
                _id: { $ne: userId },
                email: dataSave.email,
                role_type: 'user',
                deleted_at: null
            })

            if (emailCheck) {
                const data = {
                    _status: false,
                    _message: 'User with same email id is already exist.',
                    _data: null
                }

                return response.send(data)
            }
        }

        // Regenerate the slug only when the name actually changes,
        // otherwise the user's own slug would be counted as a duplicate.
        if (dataSave.name && dataSave.name != userCheck.name) {
            var slug = slugify(dataSave.name, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(userModal, slug);
        }

        if (request?.file) {
            dataSave.image = request.file.filename
        }

        dataSave.updated_at = Date.now();

        userModal.findOneAndUpdate({
            _id: userId
        }, {
            $set: dataSave
        }, {
            returnDocument: 'after',
            runValidators: true
        })
            .select('-password')
            .then((result) => {

                const data = {
                    _status: true,
                    _message: 'Profile updated successfully !',
                    _data: result
                }

                return response.send(data)
            })
            .catch((error) => {

                const errorMessages = {};

                for (var i in error.errors) {
                    errorMessages[i] = error.errors[i].message
                }

                const data = {
                    _status: false,
                    _message: 'Something went wrong !',
                    _error: errorMessages,
                    _data: null
                }

                return response.send(data)
            })
    } catch (error) {
        const data = {
            _status: false,
            _message: 'Something went wrong with server !',
            _error: error,
            _data: null
        }

        return response.send(data)
    }
}

exports.changePassword = async (request, response) => {
    try {
        var userId = request.decoded.userInfo._id;

        var current_password = request.body?.current_password;
        var new_password = request.body?.new_password;
        var confirm_password = request.body?.confirm_password;

        if (!current_password || !new_password || !confirm_password) {
            const data = {
                _status: false,
                _message: 'Current password, new password and confirm password are required.',
                _data: null
            }

            return response.send(data)
        }

        if (new_password != confirm_password) {
            const data = {
                _status: false,
                _message: 'New password and confirm password do not match.',
                _data: null
            }

            return response.send(data)
        }

        if (current_password == new_password) {
            const data = {
                _status: false,
                _message: 'New password must be different from current password.',
                _data: null
            }

            return response.send(data)
        }

        var userCheck = await userModal.findOne({
            _id: userId,
            role_type: 'user',
            deleted_at: null
        })

        if (!userCheck) {
            const data = {
                _status: false,
                _message: "User not found.",
                _data: null
            }

            return response.send(data)
        }

        if (!userCheck['status']) {
            const data = {
                _status: false,
                _message: "Your account is inactive. Please contact support.",
                _data: null
            }

            return response.send(data)
        }

        var checkPassword = await bcrypt.compare(current_password, userCheck.password);

        if (!checkPassword) {
            const data = {
                _status: false,
                _message: "Current password is incorrect.",
                _data: null
            }

            return response.send(data)
        }

        var hashPassword = await bcrypt.hash(new_password, saltRounds);

        userModal.updateOne({
            _id: userId
        }, {
            $set: {
                password: hashPassword,
                updated_at: Date.now()
            }
        })
            .then((result) => {

                const data = {
                    _status: true,
                    _message: 'Password changed successfully !',
                    _data: null
                }

                return response.send(data)
            })
            .catch((error) => {

                const errorMessages = {};

                for (var i in error.errors) {
                    errorMessages[i] = error.errors[i].message
                }

                const data = {
                    _status: false,
                    _message: 'Something went wrong !',
                    _error: errorMessages,
                    _data: null
                }

                return response.send(data)
            })
    } catch (error) {
        const data = {
            _status: false,
            _message: 'Something went wrong with server !',
            _error: error,
            _data: null
        }

        return response.send(data)
    }
}

exports.forgotPassword = async (request, response) => {
    try {
        var email = request.body?.email;

        if (!email || typeof email != 'string') {
            const data = {
                _status: false,
                _message: 'Email is required.',
                _data: null
            }

            return response.send(data)
        }

        var userCheck = await userModal.findOne({
            email: email,
            role_type: 'user',
            deleted_at: null
        })

        if (!userCheck) {
            const data = {
                _status: false,
                _message: "Email id dosn't exist.",
                _data: null
            }

            return response.send(data)
        }

        if (!userCheck['status']) {
            const data = {
                _status: false,
                _message: "Your account is inactive. Please contact support.",
                _data: null
            }

            return response.send(data)
        }

        // The plain token goes only in the email, the database stores its hash.
        var resetToken = crypto.randomBytes(32).toString('hex');

        await userModal.updateOne({
            _id: userCheck._id
        }, {
            $set: {
                reset_password_token: hashToken(resetToken),
                reset_password_expires: Date.now() + resetTokenMinutes * 60 * 1000
            }
        })

        var resetLink = `${process.env.reset_password_url}?token=${resetToken}`;

        try {
            await transporter.sendMail({
                from: process.env.mail_user,
                to: userCheck.email,
                subject: 'Reset your password',
                text: `Open this link to reset your password: ${resetLink}\n\nThis link is valid for ${resetTokenMinutes} minutes. If you did not request this, ignore this email.`,
                html: `<p>Click the link below to reset your password:</p>
                    <p><a href="${resetLink}">Reset Password</a></p>
                    <p>This link is valid for ${resetTokenMinutes} minutes. If you did not request this, ignore this email.</p>`,
            });
        } catch (error) {
            console.error('Error while sending mail:', error);

            const data = {
                _status: false,
                _message: 'Unable to send reset password email. Please try again.',
                _data: null
            }

            return response.send(data)
        }

        const data = {
            _status: true,
            _message: 'Reset password link has been sent to your email.',
            _data: null
        }

        return response.send(data)
    } catch (error) {
        console.error(error);

        const data = {
            _status: false,
            _message: 'Something went wrong with server !',
            _data: null
        }

        return response.send(data)
    }
}

exports.resetPassword = async (request, response) => {
    try {
        var token = request.body?.token;
        var new_password = request.body?.new_password;
        var confirm_password = request.body?.confirm_password;

        if (!token || !new_password || !confirm_password) {
            const data = {
                _status: false,
                _message: 'Token, new password and confirm password are required.',
                _data: null
            }

            return response.send(data)
        }

        if (new_password !== confirm_password) {
            const data = {
                _status: false,
                _message: 'New password and confirm password do not match.',
                _data: null
            }

            return response.send(data)
        }

        var hashPassword = await bcrypt.hash(new_password, saltRounds);

        // Check the token and remove it in a single query, so it can be used only once.
        var result = await userModal.findOneAndUpdate({
            reset_password_token: hashToken(String(token)),
            reset_password_expires: { $gt: Date.now() },
            role_type: 'user',
            status: true,
            deleted_at: null
        }, {
            $set: {
                password: hashPassword,
                updated_at: Date.now()
            },
            $unset: {
                reset_password_token: 1,
                reset_password_expires: 1
            }
        })

        if (!result) {
            const data = {
                _status: false,
                _message: 'Reset password link is invalid or expired.',
                _data: null
            }

            return response.send(data)
        }

        const data = {
            _status: true,
            _message: 'Password reset successfully !',
            _data: null
        }

        return response.send(data)
    } catch (error) {
        console.error(error);

        const data = {
            _status: false,
            _message: 'Something went wrong with server !',
            _data: null
        }

        return response.send(data)
    }
}
