const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
require('./utils/cleanup_expired_files');
const app = express();

app.use(express.json());

//import my routes
app.use('/auth', require('./routes/auth'));
app.use('/chats', require('./routes/chats'));
app.use('/contacts', require('./routes/contacts'));
app.use('/groups', require('./routes/groups'));
app.use('/inbox', require('./routes/inbox'));
app.use('/messages', require('./routes/messages'));
app.use('/settings', require('./routes/settings'));
app.use('/timeline', require('./routes/timeline'));


//connect to mongodb using the url in the env variable
mongoose.connect(process.env.MONGO_URI_LOCAL || process.env.MONGO_URI)
    .catch(error => console.log(`DB connection error: ${error}`));

const con = mongoose.connection;

//handle errors when opening mongodb
con.on('open', error => {
    if (!error)
        console.log('DB connection successful, connected to', mongoose.connection.name);
    else
        console.log(`Error connecting to DB: ${error}`);
});

//handle mongoose disconnects from mongodb'
con.on('disconnected', error => {
    console.log(`Mongoose lost connection with MongoDB: ${error}`);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));