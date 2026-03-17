const express = require('express');
const router = express.Router();
const upload = require("../middleware/multer");
const verifyToken = require('../middleware/verifyToken')
const{ getAllTweet, getMyTweet, getFollowedTweet, likeTweet,getComments,getCategoryTweet, addComment, createTweet}= require('../controller/tweetController');

router.get('/getAllTweet',verifyToken,getAllTweet); //
router.get('/getMyTweet',verifyToken,getMyTweet);   //
router.post('/createTweet', verifyToken, upload.single("image"), createTweet); //
router.get('/getFollowedTweet',verifyToken,getFollowedTweet); //
router.post("/like/:id", verifyToken, likeTweet); //
router.post("/comment/:id", verifyToken, addComment); //
router.get("/comments/:id", verifyToken, getComments); //
router.get("/getCategoryTweet/:category", verifyToken, getCategoryTweet); //

module.exports = router;
