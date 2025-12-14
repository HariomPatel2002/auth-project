const jwt = require('jsonwebtoken');

exports.identifier = (req, res, next) => {
  let token;

  if (req.headers.authorization) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(403).json({ success: false, message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.TOKEN_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};

// exports.identifier = (req,res)=>{
//     let token;
//     if(req.headers.client === 'not-browser'){
//         token = req.header.authorization
//     }else{
//         token = req.cookie['Authorization']
//     }
//     if(!token){
//         return res.status(403).json({success: false, message: 'Unauthorized'})
//     }
//     try{
//         const userToken = token.split('')[1];
//         const jwtVerified = jwt.verify(userToken, process.env.TOKEN_SECRET);
//         if(jwtVerified){
//             req.user = jwtVerified;
//             next()
//         }
//         else{
//             throw new Error('error in the token');
//         }
//     }catch(error){
//         console.log(error);
//     }
// }