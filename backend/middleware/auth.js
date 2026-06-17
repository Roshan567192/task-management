const jwt=require('jsonwebtoken');
const JWT_SECRET=process.env.JWT_SECRET;

exports.auth=(req,res,next)=>{
    const authHeader=req.header('Authorization') || '';
    const token=authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
    if(!token){
        return res.status(401).json({message:"Access denied. No token provided."})
    }
    try{
        const decoded=jwt.verify(token,JWT_SECRET)
        req.userId=decoded.id
        req.role=decoded.role
        next()
    }catch(err){
        res.status(400).json({message:"Invalid token."})
    }
}

exports.requiredRole=(roles)=>{
    return(req,res,next)=>{
        if(!roles.includes(req.role)){
            return res.status(403).json({message:'access denied for your role'})
        }
        next()
    }
}