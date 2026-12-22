const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config()
require('./src/Config/database.js');

const server = express();

server.use(express.json());
server.use(express.urlencoded({
    extended: true
}));

server.use(bodyParser.json());
server.use(cors());

server.use('/uploads', express.static('uploads'));

server.get('/', (request, response) => {
    response.send('Server is working !!')
})

// Admin
require('./src/Routes/Admin/materialRoutes.js')(server);
require('./src/Routes/Admin/whyChooseUsRoutes.js')(server);
require('./src/Routes/Admin/colorRoutes.js')(server);
require('./src/Routes/Admin/categoryRoutes.js')(server);
require('./src/Routes/Admin/subCategoryRoutes.js')(server);
require('./src/Routes/Admin/subSubCategoryRoutes.js')(server);
require('./src/Routes/Admin/productRoutes.js')(server);


// Website
require('./src/Routes/Website/userRoutes.js')(server);

// Application


server.listen(process.env.PORT, () => {
    console.log('Server is working Fine.')
});