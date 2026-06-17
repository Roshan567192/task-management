const express=require('express');
const Task=require('../models/task');
const {auth,requiredRole}=require("../middleware/auth");
const router=express.Router();


router.post('/',auth,requiredRole(['admin','manager']),async(req,res)=>{
    try{
        const task=await Task.create({...req.body,createdBy:req.userId})
        res.status(201).json({message:'Task created successfully', task})
    } catch(err){
        res.status(400).json({message:err.message})
    }

})



router.get('/',auth,async(req,res)=>{
    try{
        const { title, status, page = 1, limit = 10 } = req.query
        const filter = {}

        if (req.role === 'user') {
            filter.assignedUser = req.userId
        }

        if (title) {
            filter.title = { $regex: title, $options: 'i' }
        }

        if (status) {
            filter.status = status
        }

        const pageNumber = Math.max(1, parseInt(page, 10) || 1)
        const limitNumber = Math.max(1, parseInt(limit, 10) || 10)

        const total = await Task.countDocuments(filter)
        const tasks = await Task.find(filter)
            .populate('assignedUser','name email role')
            .populate('createdBy','name email')
            .sort({createdAt:-1})
            .skip((pageNumber - 1) * limitNumber)
            .limit(limitNumber)

        res.status(200).json({ tasks, total, page: pageNumber, limit: limitNumber })
    } catch(err){
        res.status(400).json({message:err.message})
    }
})

router.put('/:id',auth,requiredRole(['admin','manager']),async(req,res)=>{
    try{
        const task=await Task.findById(req.params.id)
        if(!task){
            return res.status(404).json({message:"task not found"})
        }
        Object.assign(task, req.body)
        await task.save()
        await task.populate('assignedUser','name email role')
        await task.populate('createdBy','name email')
        res.status(200).json(task)
    } catch(err){
        res.status(400).json({message:err.message})
    }
})

router.delete('/:id',auth,requiredRole(['admin']),async(req,res)=>{
    try{
        const task=await Task.findByIdAndDelete(req.params.id)
        if(!task){
            return res.status(404).json({message:"task not found"})
        }
        res.status(200).json({message:"task deleted"})
    } catch(err){
        res.status(400).json({message:err.message})
    }
})

module.exports=router