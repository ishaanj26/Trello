const mongoose = require("mongoose");

const User = mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }
})

const Organization = mongoose.Schema({
    members: {    
        type: [mongoose.Schema.Types.ObjectId],
        ref: "User"
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    } ,
    admin :{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
})

const Boards = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    organization: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization"
    },
    members: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "User"
    }
})

const Issues = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {  
     type : String,
     required : true
    },
    board: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Boards"
    },
    members: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "User"
    }
})

module.exports = {
    User: mongoose.model("User", User),
    Organization: mongoose.model("Organization", Organization),
    Boards: mongoose.model("Boards", Boards),
    Issues: mongoose.model("Issues", Issues)
};