const mongoose=require('mongoose');


const TaskSchema=new mongoose.Schema({
    title:{type:String,required:true},
    description:{type:String,required:true},
    priority:{type:String,enum:["low","medium","high"],default:"medium"},
    status:{type:String,enum:["pending","in-progress","completed"],default:"pending"},
    assignedUser:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
    dueDate:{type:Date},
    createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
})


module.exports=mongoose.model("Task",TaskSchema)