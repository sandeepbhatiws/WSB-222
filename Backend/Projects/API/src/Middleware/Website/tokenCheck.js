var secretKey = '1234567890'
var jwt = require('jsonwebtoken');

const checkToken = (request, response, next) => {

    try{
        var token = request.headers.authorization.split(' ');
        var decoded = jwt.verify(token[1], secretKey);

        request.decoded = decoded;
        next()

    } catch (error) {
        if(error['name'] == 'TokenExpiredError'){
            const data = {
                _status : false,
                _message : 'Token Expired',
                _is_expiry : 1, 
                _data : null
            }

            return response.send(data);
        } else {
            const data = {
                _status : false,
                _message : 'Invalid Token',
                _data : null
            }

            return response.send(data);
        }
    }
}

module.exports = checkToken;