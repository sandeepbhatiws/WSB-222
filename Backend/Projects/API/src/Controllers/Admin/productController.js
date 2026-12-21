const { generateUniqueSlug } = require("../../Config/CommonFunctions");
const categoryModal = require("../../Models/Category");
const subCategoryModal = require("../../Models/SubCategory");
const subSubCategoryModal = require("../../Models/SubSubCategory");
const materialModal = require("../../Models/Material");
const colorModal = require("../../Models/color");
const productModal = require("../../Models/Product")
var slugify = require('slugify');

exports.parentCategories = async(request, response) => {

    var andCondition = [
        {
            deleted_at : null,
        }
    ]

    var orCondition = [
        {
            status : true
        }
    ];

    if(request.body?.id){
        orCondition.push({ _id : request.body?.id })
    }

    var filter = { $and : andCondition }

    if(orCondition.length > 0){
        filter.$or = orCondition;
    }

    try {
        categoryModal.find(filter)
        .select('name')
        .sort({
            _id : 'desc',
            order : 'asc'
        })
        .then((result) => {
            if(result.length > 0){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _data : result
                }

                return response.send(data)
            } else {
                const data = {
                    _status : false,
                    _message : 'No Record Found !',
                    _data : []
                }

                return response.send(data)
            }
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
                _data : []
            }

            return response.send(data)
        })
    } catch (error) {
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : []
        }

        return response.send(data)
    }
}

exports.subCategories = async(request, response) => {

    var andCondition = [
        {
            deleted_at : null,
        }
    ]

    var orCondition = [
        {
            status : true
        }
    ];

    if(request.body?.parent_category_id){
        andCondition.push({ parent_category_id : request.body?.parent_category_id })
    }

    if(request.body?.id){
        orCondition.push({ _id : request.body?.id })
    }

    var filter = { $and : andCondition }

    if(orCondition.length > 0){
        filter.$or = orCondition;
    }

    try {
        subCategoryModal.find(filter)
        .select('name')
        .sort({
            _id : 'desc',
            order : 'asc'
        })
        .then((result) => {
            if(result.length > 0){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _data : result
                }

                return response.send(data)
            } else {
                const data = {
                    _status : false,
                    _message : 'No Record Found !',
                    _data : []
                }

                return response.send(data)
            }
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
                _data : []
            }

            return response.send(data)
        })
    } catch (error) {
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : []
        }

        return response.send(data)
    }
}

exports.subSubCategories = async(request, response) => {

    var andCondition = [
        {
            deleted_at : null,
        }
    ]

    var orCondition = [
        {
            status : true
        }
    ];

    if(request.body?.parent_category_id){
        andCondition.push({ parent_category_id : request.body?.parent_category_id })
    }

    if(request.body?.sub_category_id){
        andCondition.push({ sub_category_id : request.body?.sub_category_id })
    }

    if(request.body?.id){
        orCondition.push({ _id : request.body?.id })
    }

    var filter = { $and : andCondition }

    if(orCondition.length > 0){
        filter.$or = orCondition;
    }

    try {
        subSubCategoryModal.find(filter)
        .select('name')
        .sort({
            _id : 'desc',
            order : 'asc'
        })
        .then((result) => {
            if(result.length > 0){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _data : result
                }

                return response.send(data)
            } else {
                const data = {
                    _status : false,
                    _message : 'No Record Found !',
                    _data : []
                }

                return response.send(data)
            }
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
                _data : []
            }

            return response.send(data)
        })
    } catch (error) {
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : []
        }

        return response.send(data)
    }
}

exports.materials = async(request, response) => {

    var andCondition = [
        {
            deleted_at : null,
        }
    ]

    var orCondition = [
        {
            status : true
        }
    ];

    if(request.body?.id){
        orCondition.push({ _id : request.body?.id })
    }

    var filter = { $and : andCondition }

    if(orCondition.length > 0){
        filter.$or = orCondition;
    }

    try {
        materialModal.find(filter)
        .select('name')
        .sort({
            _id : 'desc',
            order : 'asc'
        })
        .then((result) => {
            if(result.length > 0){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _data : result
                }

                return response.send(data)
            } else {
                const data = {
                    _status : false,
                    _message : 'No Record Found !',
                    _data : []
                }

                return response.send(data)
            }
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
                _data : []
            }

            return response.send(data)
        })
    } catch (error) {
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : []
        }

        return response.send(data)
    }
}

exports.colors = async(request, response) => {

    var andCondition = [
        {
            deleted_at : null,
        }
    ]

    var orCondition = [
        {
            status : true
        }
    ];

    if(request.body?.id){
        orCondition.push({ _id : request.body?.id })
    }

    var filter = { $and : andCondition }

    if(orCondition.length > 0){
        filter.$or = orCondition;
    }

    try {
        colorModal.find(filter)
        .select('name code')
        .sort({
            _id : 'desc',
            order : 'asc'
        })
        .then((result) => {
            if(result.length > 0){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _data : result
                }

                return response.send(data)
            } else {
                const data = {
                    _status : false,
                    _message : 'No Record Found !',
                    _data : []
                }

                return response.send(data)
            }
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
                _data : []
            }

            return response.send(data)
        })
    } catch (error) {
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : []
        }

        return response.send(data)
    }
}

exports.create = async(request, response) => {
    try {
        const dataSave = request.body;

        if(request.body?.name){
            var slug = slugify(request.body?.name, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(productModal, slug);
        }

        if(request.files?.image){
            dataSave.image = request.files.image[0].filename
        }

        if(request.files?.images){
            dataSave.images = request.files.images.map((file) => file.filename)
        }

        productModal(dataSave).save()
        .then((result) => {
            const data = {
                _status : true,
                _message : 'Record Inserted !',
                _image_url : process.env.product_image,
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
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : null
        }

        return response.send(data)
    }
}

exports.view = async(request, response) => {

    var page = 1;
    var limit = 15;
    var skip = 0

    if(request.body?.limit){
        limit = request.body?.limit;
    }

    if(request.body?.page){
        page = request.body?.page;
        skip = (page - 1) * limit;
    }

    var andCondition = [
        {
            deleted_at : null
        }
    ]

    var orCondition = [];

    if(request.body?.name){
        // Escape special characters, so that searching "Sofa (3 Seater)" does not break the RegExp
        var name = new RegExp(String(request.body.name).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),"i");
        andCondition.push({ name : name })
    }

    if(request.body?.parent_category_id){
        andCondition.push({ parent_category_id : request.body?.parent_category_id })
    }

    if(request.body?.sub_category_id){
        andCondition.push({ sub_category_id : request.body?.sub_category_id })
    }

    if(request.body?.sub_sub_category_id){
        andCondition.push({ sub_sub_category_id : request.body?.sub_sub_category_id })
    }

    if(request.body?.material_id){
        andCondition.push({ material_id : { $in : [].concat(request.body.material_id) } })
    }

    if(request.body?.color_id){
        andCondition.push({ color_id : { $in : [].concat(request.body.color_id) } })
    }

    if(request.body?.price_from){
        andCondition.push({ sale_price : { $gte : request.body?.price_from } })
    }

    if(request.body?.price_to){
        andCondition.push({ sale_price : { $lte : request.body?.price_to } })
    }

    var filter = { $and : andCondition }

    if(orCondition.length > 0){
        filter.$or = orCondition;
    }

    try {
        var totalRecords = await productModal.find(filter).countDocuments();

        productModal.find(filter)
        .select('name code image parent_category_id sub_category_id sub_sub_category_id material_id color_id actual_price sale_price product_type is_best_seller is_top_rated slug order status')
        .populate('parent_category_id', 'name')
        .populate('sub_category_id', 'name')
        .populate('sub_sub_category_id', 'name')
        .populate('material_id', 'name')
        .populate('color_id', 'name code')
        .limit(limit).skip(skip)
        .sort({
            _id : 'desc'
        })
        .then((result) => {
            if(result.length > 0){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _image_url : process.env.product_image,
                    _paginate : {
                        current_page : page,
                        total_pages : Math.ceil(totalRecords/limit),
                        total_records : totalRecords
                    },
                    _data : result
                }

                return response.send(data)
            } else {
                const data = {
                    _status : false,
                    _message : 'No Record Found !',
                    _data : []
                }

                return response.send(data)
            }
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
                _data : []
            }

            return response.send(data)
        })
    } catch (error) {
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : []
        }

        return response.send(data)
    }
}

exports.details = async(request, response) => {
    try {
        productModal.findOne({
            _id : request.params.id,
            deleted_at : null
        })
        .populate('parent_category_id', 'name')
        .populate('sub_category_id', 'name')
        .populate('sub_sub_category_id', 'name')
        .populate('material_id', 'name')
        .populate('color_id', 'name code')
        .then((result) => {
            if(result){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _image_url : process.env.product_image,
                    _data : result
                }

                return response.send(data)
            } else {
                const data = {
                    _status : false,
                    _message : 'No Record Found !',
                    _data : ''
                }

                return response.send(data)
            }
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
                _data : ''
            }

            return response.send(data)
        })
    } catch (error) {
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : ''
        }

        return response.send(data)
    }
}

exports.update = async(request, response) => {
    try {
        const dataSave = request.body;

        const product = await productModal.findOne({
            _id : request.params.id,
            deleted_at : null
        });

        if(!product){
            const data = {
                _status : false,
                _message : 'No Record Found !',
                _data : null
            }

            return response.send(data)
        }

        // Create the new slug only when the name is changed
        if(request.body?.name && request.body.name != product.name){
            var slug = slugify(request.body?.name, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(productModal, slug);
        }

        dataSave.updated_at = Date.now()

        if(request.files?.image){
            dataSave.image = request.files.image[0].filename
        }

        // old_images : names of the already uploaded images which should be kept
        if(request.files?.images || request.body?.old_images){
            const oldImages = [].concat(request.body?.old_images || []);
            const newImages = (request.files?.images || []).map((file) => file.filename);

            dataSave.images = [
                ...product.images.filter((image) => oldImages.includes(image)),
                ...newImages
            ]
        }

        // save() runs the model validations, updateOne() does not
        product.set(dataSave).save()
        .then((result) => {
            const data = {
                _status : true,
                _message : 'Record Updated !',
                _image_url : process.env.product_image,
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
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : null
        }

        return response.send(data)
    }
}

exports.changeStatus = async(request, response) => {
    try {
        productModal.updateMany({
            _id : request.body.id
        }, 
        [
            {
                $set : {
                    status : { $not: "$status" },
                    updated_at : new Date()
                }
            }
        ],
        {
            updatePipeline: true
        }
        )
        .then((result) => {
            const data = {
                _status : true,
                _message : 'Status Changed !',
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
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : null
        }

        return response.send(data)
    }
}

exports.destroy = async(request, response) => {
    try {
        const dataSave = {
            deleted_at : Date.now()
        };

        productModal.updateMany({
            _id : request.body.id
        }, {
            $set : dataSave
        })
        .then((result) => {
            const data = {
                _status : true,
                _message : 'Record deleted !',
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
        const data = {
            _status : false,
            _message : 'Something went wrong with server !',
            _error : error,
            _data : null
        }

        return response.send(data)
    }
}