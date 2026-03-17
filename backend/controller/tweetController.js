const Tweet = require("../schema/tweetSchema");
const User = require("../schema/userSchema")

const createTweet = async (req, res) => {
    try {
        const { text,category } = req.body;
        // multer gives uploaded file in req.file
        let image = null;
        if (req.file) {
            image = "/uploads/" + req.file.filename;
        }
        if ((!text || text.trim() === "") && !image) {
            return res.status(400).json({status: 0, msg:"Tweet must contain text or image"});
        }
        if (!category) {                        //category checking
            return res.status(400).json({status: 0, msg:"Category is required"});
        }
        const newTweet = new Tweet({
            author: req.user.id,
            text: text ? text.trim() : "",
            category: category,
            image: image
        });
        await newTweet.save();
        await newTweet.populate("author", "_id username name profilePic");
        res.status(201).json({
            status: 1,
            msg: "Tweet created successfully",
            tweet: newTweet
        });
    } catch (err) {
        res.status(500).json({status: 0,msg: err.message});
    }
};

const getAllTweet = async (req, res) => {
    try {
        const tweets = await Tweet.find().populate("author", "_id username name profilePic").sort({ createdAt: 1 });
        res.json({status: 1, tweets});
    } catch (err) {
        res.status(500).json({status: 0, msg: "Server error"});
    }
};

const getCategoryTweet = async(req,res)=>{
    try{
        const category = req.params.category;
        const tweets = await Tweet.find({category}).populate("author", "_id username name profilePic").sort({createdAt:1})
        res.json({status: 1,tweets});
    } catch (err) {
        res.status(500).json({status: 0, msg: "Server error"});
    }
}

const getFollowedTweet = async (req, res) => {
   try {
      const userId = req.user.id;
      const user = await User.findById(userId);
      if (!user) {
         return res.status(404).json({status: 0,msg: "User not found"});
      }
      const tweets = await Tweet.find({author: { $in: user.following }})//it is simply Tweet.find({author}) but author should be from user.following[]
      .populate("author", "_id username name profilePic")
      .sort({ createdAt: 1 });
      res.status(200).json({
         status: 1,
         tweets
      });
   } catch (err) {
      res.status(500).json({status: 0,msg: err.message});
   }
};

const likeTweet = async (req, res) => {
    try {
        const tweet = await Tweet.findById(req.params.id);
        if (!tweet) {
            return res.status(404).json({ status: 0, msg: "Tweet not found" });
        }
        if (tweet.likes.includes(req.user.id)) {
            tweet.likes.pull(req.user.id);
        } else {
            tweet.likes.push(req.user.id);
        }
        await tweet.save();
        res.status(200).json({ status: 1 });
    } catch (err) {
        res.status(500).json({ status: 0, msg: err.message });
    }
};

const getMyTweet = async(req,res)=>{
    try{
        const tweets= await Tweet.find({author:req.user.id}).populate('author','_id username name profilePic').sort({createdAt:-1});
        res.json({status:1, tweets})
   } catch (err) {
        res.status(500).json({ status: 0, msg: "Server error"});
    }
};

const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const tweet = await Tweet.findById(req.params.id);
        if (!tweet) {
            return res.status(404).json({ status: 0, msg: "Tweet not found" });
        }
        tweet.comments.push({
            user: req.user.id,
            text
        });
        await tweet.save();
        res.json({ status: 1, msg: "comment added" });
    } catch (err) {
        res.status(500).json({ status: 0, msg: err.message });
    }
};

const getComments = async (req, res) => {
    try {
        const tweet = await Tweet.findById(req.params.id)
        .populate("comments.user", "_id username profilePic");
        if (!tweet) {
            return res.status(404).json({ status: 0, msg: "Tweet not found" });
        }
        return res.status(200).json({
            status: 1,
            comments: tweet.comments
        });
    } catch (err) {
        return res.status(500).json({ status: 0, msg: err.message });
    }
};


module.exports = {getAllTweet, getMyTweet, createTweet, getFollowedTweet, addComment, likeTweet,getCategoryTweet, getComments}
