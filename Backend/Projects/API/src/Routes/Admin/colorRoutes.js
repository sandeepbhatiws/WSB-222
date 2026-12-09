const express = require('express');
const { create, view, details, update, changeStatus, destroy } = require('../../Controllers/Admin/colorController');
const multer  = require('multer')
const upload = multer({ dest: 'uploads/' })

const router = express.Router();

module.exports = app => {

    router.post('/create', upload.none(), create);

    router.post('/view', upload.none(), view);

    router.post('/details/:id', upload.none(), details);

    router.put('/update/:id', upload.none(), update);

    router.post('/change-status', upload.none(), changeStatus);

    router.delete('/delete', upload.none(), destroy);

    app.use('/api/admin-panel/colors', router);
}