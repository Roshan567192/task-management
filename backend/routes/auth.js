const express=require('express');
const router=express.Router();
const jwt=require('jsonwebtoken');
const JWT_SECRET=process.env.JWT_SECRET;
const User=require('../models/user');

console.log('JWT_SECRET loaded:', JWT_SECRET ? 'YES' : 'NO');

router.post('/register',async(req,res)=>{
    console.log('Register route called with body:', req.body);
    try{
        const {name,email,password}=req.body;
        let user=await User.findOne({email});
        if(user){
            return res.status(400).json({message:'user already exist'})
        }
        user =new User({name,email,password,role:"user"})
        await user.save()
        const token=jwt.sign({id:user._id,role:user.role},JWT_SECRET,{expiresIn:'1d'})
        res.json({token,user:{id:user._id,name,email,role:user.role}})
    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({message:'internal server error'})
    }
})

router.post('/login',async(req,res)=>{
    try{
        const {email,password}=req.body;
        const user=await User.findOne({email});
        if(!user || !user.comparePassword(password)){
            return res.status(400).json({message:'invalid credentials'})
        }
        const token=jwt.sign({id:user._id,role:user.role},JWT_SECRET,{expiresIn:'1d'})
        res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}})
    } catch (error) {
        return res.status(500).json({message:'internal server error'})
    }
})

module.exports=router
