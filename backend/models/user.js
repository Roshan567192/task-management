const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');

const UserSchema=new mongoose.Schema({
    name:{type:String,required:true},
    email:{type:String,required:true,unique:true},
    password:{type:String,required:true},
    role:{type:String,enum:['user','admin','manager'],default:'user'}
})

UserSchema.pre("save", async function(){
    if(!this.isModified('password')) return;
    this.password=await bcrypt.hash(this.password,10)
})

UserSchema.methods.comparePassword=function(pass){
    return bcrypt.compareSync(pass,this.password)
}

module.exports=mongoose.model("User",UserSchema)



