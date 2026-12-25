const express = require('express');
const multer  = require('multer')
const upload = multer({ dest: 'uploads/users/' })
const crypto = require('crypto')
const path = require('path');
const { register, login, viewProfile, updatProfile, changePassword, forgotPassword, resetPassword } = require('../../Controllers/Website/userController');
const checkToken = require('../../Middleware/Website/tokenCheck');

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/users')
  },
  filename: function (req, file, cb) {
    var imageExtensin = path.extname(file.originalname)
    crypto.randomBytes(16, function (err, raw) {
      if (err) return cb(err)
      cb(null, file.fieldname + '-' + raw.toString('hex')+imageExtensin)
    })
  }
})

const uploads = multer({ storage: storage })

module.exports = app => {

    router.post('/register', upload.none(), register);

    router.post('/login', upload.none(), login);

    router.post('/view-profile', upload.none(), checkToken, viewProfile);

    router.put('/update-profile', checkToken, uploads.single('image'), updatProfile);

    router.put('/change-password', upload.none(), checkToken, changePassword);

    router.post('/forgot-password', upload.none(), forgotPassword);

    router.put('/reset-password', upload.none(), resetPassword);

    app.use('/api/website/users', router);
}