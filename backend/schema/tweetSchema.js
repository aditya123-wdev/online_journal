const mongoose = require("mongoose");

const tweetSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    text: {
        type: String,
        required: true,
        maxlength: 280
    },
    category: {
    type: String,
    enum: [
            "technology","programming","science","education","business","finance","startups","sports","health","fitness","entertainment","movies","music","gaming","politics","news","travel","food","fashion","art","photography","books","history","lifestyle","relationships","motivation","memes","general"
        ],
    required: true
    },
    image: {
        type: String,
        default: null
    },

    likes: [
        {                                           //Store who liked
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],

    comments: [
        {                                           //store comments
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            },
            text: String,
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ],
}, { timestamps: true });

module.exports = mongoose.model("Tweet", tweetSchema);