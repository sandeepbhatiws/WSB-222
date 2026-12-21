const { generateUniqueSlug } = require("../../Config/CommonFunctions");
const categoryModal = require("../../Models/Category");
const subCategoryModal = require("../../Models/SubCategory");
const subSubCategoryModal = require("../../Models/SubSubCategory")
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

exports.create = async(request, response) => {
    try {
        const dataSave = request.body;

        if(request.body?.name){
            var slug = slugify(request.body?.name, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(subSubCategoryModal, slug);
        }

        if(request?.file){
            dataSave.image = request.file.filename
        }

        subSubCategoryModal(dataSave).save()
        .then((result) => {
            const data = {
                _status : true,
                _message : 'Record Inserted !',
                _image_url : process.env.category_image,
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
        var name = new RegExp(request.body.name,"i");
        andCondition.push({ name : name })
    }

    if(request.body?.parent_category_id){
        andCondition.push({ parent_category_id : request.body?.parent_category_id })
    }

    if(request.body?.sub_category_id){
        andCondition.push({ sub_category_id : request.body?.sub_category_id })
    }

    var filter = { $and : andCondition }

    if(orCondition.length > 0){
        filter.$or = orCondition;
    }

    var totalRecords = await subSubCategoryModal.find(filter).countDocuments();

    try {
        subSubCategoryModal.find(filter)
        .select('name parent_category_id sub_category_id image slug order status')
        .populate('parent_category_id', 'name')
        .populate('sub_category_id', 'name')
        .limit(limit).skip(skip)
        .sort({
            _id : 'desc'
        })
        .then((result) => {
            if(result.length > 0){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _image_url : process.env.category_image,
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
        subSubCategoryModal.findOne({
            _id : request.params.id,
            deleted_at : null
        })
        .then((result) => {
            if(result){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _image_url : process.env.category_image,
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

        if(request.body?.name){
            var slug = slugify(request.body?.name, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(subSubCategoryModal, slug);
        }

        dataSave.updated_at = Date.now()

        if(request?.file){
            dataSave.image = request.file.filename
        }

        subSubCategoryModal.updateOne({
            _id : request.params.id
        }, {
            $set : dataSave
        })
        .then((result) => {
            const data = {
                _status : true,
                _message : 'Record Updated !',
                _image_url : process.env.category_image,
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
        subSubCategoryModal.updateMany({
            _id : request.body.id
        }, 
        [
            {
                $set : {
                    status : { $not: "$status" },
                    updated_at : Date.now()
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

        subSubCategoryModal.updateMany({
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