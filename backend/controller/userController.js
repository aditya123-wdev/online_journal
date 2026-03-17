const User = require('../schema/userSchema');
const Tweet = require('../schema/tweetSchema');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


// ================= SIGNUP =================
const signup = async (req, res) => {
    try {
        const { name, email, username, password } = req.body;

        if (!name || !username || !email || !password) {
            return res.status(400).json({ status: 0, msg: "please fill all fields" });
        }
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });
        if (existingUser) {
            return res.status(409).json({ status: 0, msg: "User already exists" });
        }
        const hashedPassword = await bcrypt.hash(password, 9);
        const newUser = await User.create({
            name,
            email,
            username,
            password: hashedPassword

        });

        return res.status(201).json({
            status: 1,
            msg: "account successfully created",
            user: {
                id: newUser._id,
                name: newUser.name,
                username: newUser.username,
                email: newUser.email,
                profilePic: newUser.profilePic,   
                bio: newUser.bio                  
            }
        });

    } catch (err) {
        return res.status(500).json({ status: 0, msg: err.message });
    }
};

// ================= LOGIN =================
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ status: 0, msg: "please fill all fields" });
        }
        const existingUser = await User.findOne({ email });
        if (!existingUser) {
            return res.status(404).json({ status: 0, msg: "user not found" });
        }
        const passMatch = await bcrypt.compare(password, existingUser.password);
        if (!passMatch) {
            return res.status(400).json({ status: 0, msg: "wrong password" });
        }
        const token = jwt.sign(
            { id: existingUser._id },
            process.env.jwt_secret,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            status: 1,
            msg: "login successful",
            token,
            user: {
                id: existingUser._id,
                username: existingUser.username,
                email: existingUser.email,
                profilePic: existingUser.profilePic, 
                bio: existingUser.bio                 
            }
        });
    } catch (err) {
        res.status(500).json({ status: 0, msg: err.message });
    }
};

// ================= UPDATE PROFILE =================
const updateProfile = async (req, res) => {
   try {
      const name = req.body.name;
      const bio = req.body.bio;
      let profilePic;
      if(req.file){
         profilePic = `/uploads/${req.file.filename}`;
      }
      const updatedUser = await User.findByIdAndUpdate(
         req.user.id,
         {
            name,
            bio,
            ...(profilePic && { profilePic })
         },
         { new: true, runValidators: true }
      ).select("-password");
      return res.status(200).json({
         status: 1,
         msg: "Profile updated successfully",
         user: updatedUser
      });
   } catch (err) {
      return res.status(500).json({ status: 0, msg: err.message });
   }
};

// ================= FOLLOW / UNFOLLOW =================
//token send from frontend will contain req.user.id and /Follow/:id will contain target user's id
const toggleFollow = async (req, res) => {
   try {
      const currentUserId = req.user.id;     // logged in user
      const targetUserId = req.params.id;    // user to follow
      if (currentUserId === targetUserId) {
         return res.status(400).json({
            status: 0,
            msg: "You cannot follow yourself"
         });
      }
      const currentUser = await User.findById(currentUserId);
      const targetUser = await User.findById(targetUserId);
      if (!targetUser) {
         return res.status(404).json({
            status: 0,
            msg: "User not found"          
         });
      }
      const isFollowing = currentUser.following.includes(targetUserId);
      if (isFollowing) {
         // UNFOLLOW
         currentUser.following.pull(targetUserId);
         targetUser.followers.pull(currentUserId);
      } else {
         // FOLLOW
         currentUser.following.push(targetUserId);
         targetUser.followers.push(currentUserId);
      }

      await currentUser.save();
      await targetUser.save();

      return res.status(200).json({
         status: 1,
      });

   } catch (err) {
      return res.status(500).json({ status: 0, msg: err.message });
   }
};

const getProfile = async (req, res) => {
    try {
        const profileId = req.params.id;
        // find the user
        const user = await User.findById(profileId)
            .select("profilePic username name bio");
        if (!user) {
            return res.status(404).json({
                status: 0,
                msg: "User not found"
            });
        }
        // find tweets of that user
        const tweets = await Tweet.find({ author: profileId }).populate("author","username profilePic")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            status: 1,
            user,
            tweets
        });
    } catch (err) {
        return res.status(500).json({status: 0,msg: err.message});
    }
};

const getUserMedia = async (req, res) => {
    try {
        const profileId = req.params.id;
        const media = await Tweet.find({
            author: profileId,
            image: { $exists: true, $ne:"" }
        })
        .sort({ createdAt: -1 });
        return res.status(200).json({status: 1,media});
    } catch (err) {
        return res.status(500).json({status: 0,msg: err.message});
    }
};

const searchUsers = async (req, res) => {
    try {
        const query = req.query.q;
        if (!query) {
            return res.status(400).json({
                status: 0,
                msg: "Query is required"
            });
        }
        // Case-insensitive search
        const users = await User.find({
            $or: [
                { username: { $regex: query, $options: "i" } },
                { name: { $regex: query, $options: "i" } }
            ]
        })
        .select("name username profilePic bio")
        .limit(10); // optional limit
        return res.status(200).json({status: 1,users});
    } catch (err) {
        return res.status(500).json({status: 0,msg: err.message});
    }
};
module.exports = { signup, login, updateProfile,getProfile, toggleFollow, getUserMedia, searchUsers};
