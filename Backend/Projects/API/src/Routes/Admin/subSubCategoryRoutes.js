const express = require('express');
const { parentCategories, subCategories, create, view, details, update, changeStatus, destroy } = require('../../Controllers/Admin/subSubCategoryController');
const multer  = require('multer')
const upload = multer({ dest: 'uploads/categories/' })
const crypto = require('crypto')
const path = require('path');


const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/categories')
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

    router.post('/parent-categories', upload.none(), parentCategories);

    router.post('/sub-categories', upload.none(), subCategories);

    router.post('/create', uploads.single('image'), create);

    router.post('/view', upload.none(), view);

    router.post('/details/:id', upload.none(), details);

    router.put('/update/:id', uploads.single('image'), update);

    router.post('/change-status', upload.none(), changeStatus);

    router.post('/delete', upload.none(), destroy);

    app.use('/api/admin-panel/sub-sub-categories', router);
}