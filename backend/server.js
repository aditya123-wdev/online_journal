const express = require("express")
const mongoose = require('mongoose')
const cors= require('cors')
const path = require('path')
const multer = require('multer')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
require('dotenv').config()
const app = express()
app.use(cors())
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use(express.static(path.join(__dirname,"..", "frontend")));

const authRoutes = require('./routes/authRoutes')
app.use('/api/auth',authRoutes)
const tweetRoutes = require('./routes/tweetRoutes')
app.use('/api/tweet',tweetRoutes)

mongoose.connect(process.env.mongodb_URL)
.then(()=>{
    console.log("database connected")
    app.listen(process.env.PORT,()=>{
        console.log(`server running on port ${process.env.PORT}`)
    })
}).catch((err)=>{
    console.log("error connecting to database ",err)
})

