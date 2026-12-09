const { generateUniqueSlug } = require("../../Config/CommonFunctions");
const whyChooseUsModal = require("../../Models/WhyChooseUs")
var slugify = require('slugify');

exports.create = async(request, response) => {

    console.log(request.file)

    try {
        const dataSave = request.body;

        if(request.body?.title){
            var slug = slugify(request.body?.title, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(whyChooseUsModal, slug);
        }

        if(request?.file){
            dataSave.image = request.file.filename
        }

        whyChooseUsModal(dataSave).save()
        .then((result) => {
            const data = {
                _status : true,
                _message : 'Record Inserted !',
                _image_url : process.env.why_choose_us_image,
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

    if(request.body?.title){
        var title = new RegExp(request.body.title,"i");
        andCondition.push({ title : title })
    }

    var filter = { $and : andCondition }

    if(orCondition.length > 0){
        filter.$or = orCondition;
    }

    var totalRecords = await whyChooseUsModal.find(filter).countDocuments();

    try {
        whyChooseUsModal.find(filter)
        .select('title description image slug order status')
        .limit(limit).skip(skip)
        .sort({
            _id : 'desc'
        })
        .then((result) => {
            if(result.length > 0){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _image_url : process.env.why_choose_us_image,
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
        whyChooseUsModal.findOne({
            _id : request.params.id,
            deleted_at : null
        })
        .then((result) => {
            if(result){
                const data = {
                    _status : true,
                    _message : 'Record Found !',
                    _image_url : process.env.why_choose_us_image,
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

        if(request.body?.title){
            var slug = slugify(request.body?.title, {
                lower: true,
                strict: true,
            });
            dataSave.slug = await generateUniqueSlug(whyChooseUsModal, slug);
        }

        dataSave.updated_at = Date.now()

        if(request?.file){
            dataSave.image = request.file.filename
        }

        whyChooseUsModal.updateOne({
            _id : request.params.id
        }, {
            $set : dataSave
        })
        .then((result) => {
            const data = {
                _status : true,
                _message : 'Record Updated !',
                _image_url : process.env.why_choose_us_image,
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
        whyChooseUsModal.updateMany({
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

    console.log(request.body.id)
    try {
        const dataSave = {
            deleted_at : Date.now()
        };

        whyChooseUsModal.updateMany({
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