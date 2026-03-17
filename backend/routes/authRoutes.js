const express = require('express');
const router = express.Router();
const upload = require("../middleware/multer");
const userController = require('../controller/userController');
const verifyToken = require('../middleware/verifyToken');

router.post('/signup', userController.signup);
router.post('/login', userController.login);
router.post('/updateProfile',verifyToken,upload.single("profilePic"), userController.updateProfile);
router.post('/follow/:id', verifyToken, userController.toggleFollow);
router.get('/Profile/:id',verifyToken,userController.getProfile);
router.get("/media/:id", verifyToken, userController.getUserMedia);
router.get("/search", verifyToken, userController.searchUsers);

module.exports = router;
