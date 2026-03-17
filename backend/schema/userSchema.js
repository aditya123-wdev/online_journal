const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        minlength: 3
    },

    email: {
        type: String,
        required: true,
        unique: true,
        match: [/.+@.+\..+/, "please enter a valid email"]
    },

    username: {
        type: String,
        required: true,
        unique: true,
        minlength: 3
    },

    password: {
        type: String,
        required: true,
        minlength: 5
    },

    profilePic: {
        type: String,
        default: "default-profile.png"
    },

    bio: {
        type: String,
        maxlength: 160,
        default: ""
    },

    following: [
        {
            type: mongoose.Schema.Types.ObjectId,   // default set to []
            ref: "User"
        }
   ],

   followers: [
        {
            type: mongoose.Schema.Types.ObjectId,
             ref: "User"
        }
   ]

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);