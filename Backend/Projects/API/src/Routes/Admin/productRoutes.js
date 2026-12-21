const express = require('express');
const { parentCategories, subCategories, subSubCategories, materials, colors, create, view, details, update, changeStatus, destroy } = require('../../Controllers/Admin/productController');
const multer  = require('multer')
const upload = multer({ dest: 'uploads/products/' })
const crypto = require('crypto')
const path = require('path');


const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/products')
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

const productImages = uploads.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images' }
])

module.exports = app => {

    router.post('/parent-categories', upload.none(), parentCategories);

    router.post('/sub-categories', upload.none(), subCategories);

    router.post('/sub-sub-categories', upload.none(), subSubCategories);

    router.post('/materials', upload.none(), materials);

    router.post('/colors', upload.none(), colors);

    router.post('/create', productImages, create);

    router.post('/view', upload.none(), view);

    router.post('/details/:id', upload.none(), details);

    router.put('/update/:id', productImages, update);

    router.post('/change-status', upload.none(), changeStatus);

    router.post('/delete', upload.none(), destroy);

    app.use('/api/admin-panel/products', router);
}