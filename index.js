require("dotenv").config();
const express = require('express');
const helmet  = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const authRouter = require('./routers/authRouter');
const postsRouter = require('./routers/postsRouter');
const tradeRouter = require('./routers/tradeRoutes');

const app = express(); // Instance of express
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
})); //To solve cors policy issues
app.use(helmet())
app.use(cookieParser());
app.use(express.json()) //Now it understand we are using json data 
app.use(express.urlencoded({extended:true})); //Now our application can read url encoded data 

mongoose.connect(process.env.MONGO_URI).then(() =>{
    console.log("Database Connected")
  }).catch(err =>{console.log(err);
});

app.use('/api/auth',authRouter)
app.use('/api/posts',postsRouter);
app.use('/api/trade',tradeRouter);

app.get('/', (req,res)=>{
    res.json({msg:"Hello from the server"})
})

app.listen(process.env.PORT, ()=>{
    console.log("listening ...");
})