const Post = require('../models/postsModel');
const { createPostSchema  } = require("../middlewares/validator");
exports.getPosts = async(req ,res)=>{
    const {page} = req.query;
    const postsPerPage = 10;
    try{
        let pageNum =0;
        if(page<=1){
            pageNum =0
        }else{
            pageNum = page-1;
        }
        const result = await Post.find()
        .sort({createdAt: -1})
        .skip(pageNum * postsPerPage)
        .limit(postsPerPage).populate({
            path: 'userId',
            select: 'email'
        });
        res.status(200).json({success:true, message:'posts', data:result})
    }catch(error){
        console.log(error);
    }
}

exports.createPost =  async(req,res)=>{
    console.log('The req.body is ',req.body);
    const {title, description,userId} = req.body;
    // const {userId} = req.user;
    try{
         const {error, value} = createPostSchema.validate({title, description});
            if(error){
                return res.status(401).json({sucess: false, message: error.details[0].message})
            }
            const result = await Post.create({
                title, description, userId,
            })
            res.status(200).json({sucess: true, message: 'Created', data:result})
    }catch(error){
        console.log(error);
    }
}

exports.singlePosts = async(req ,res)=>{ //http://localhost:8000/api/posts/single-posts?_id=69379c9fc529a3d772c0c25f
    const {_id} = req.query;
    try{
        const existingPost = await Post.findOne({_id})
        .populate({
            path: 'userId',
            select: 'email'
        });
        
        if(!existingPost){
            res.status(404).json({sucess: false, message: 'Post Unavailable', data:existingPost})
        }

        res.status(200).json({success:true, message:'Single Post', data:existingPost})
    }catch(error){
        console.log(error);
    }
}

exports.updatePost =  async(req,res)=>{
    console.log('The req.body is ',req.body);

    const {_id} = req.query;
    const {title, description} = req.body;
    const {userId} = req.user;
    try{
         const {error, value} = createPostSchema.validate({title, description});
            if(error){
                return res.status(401).json({sucess: false, message: error.details[0].message})
            }
            const existingPost = await Post.findOne({_id});
            if(!existingPost){
                res.status(404).json({sucess: false, message: 'Post Unavailable', data:result})
            }
            if(existingPost.userId.toString() !== userId){
                res.status(403).json({sucess: false, message: 'Unauthorized', data:result})
            }
            existingPost.title = title;
            existingPost.description = description;

            const result = await existingPost.save();
            res.status(200).json({sucess: true, message: 'Updated', data:result})
    }catch(error){
        console.log(error);
    }
}


exports.deletePost =  async(req,res)=>{
    console.log('The req.body is ',req.body);
    
    const {_id} = req.query;
    const {title, description} = req.body;
    const {userId} = req.user;
    try{
         const {error, value} = createPostSchema.validate({title, description});
            if(error){
                return res.status(401).json({sucess: false, message: error.details[0].message})
            }
            const existingPost = await Post.findOne({_id});
            if(!existingPost){
                res.status(404).json({sucess: false, message: 'Post Unavailable', data:result})
            }
            if(existingPost.userId.toString() !== userId){
                res.status(403).json({sucess: false, message: 'Unauthorized', data:result})
            }
            existingPost.title = title;
            existingPost.description = description;

            const result = await existingPost.save();
            res.status(200).json({sucess: true, message: 'Updated', data:result})
    }catch(error){
        console.log(error);
    }
}