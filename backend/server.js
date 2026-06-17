const express=require('express');
const mongoose=require('mongoose');
const cors=require('cors');
require('dotenv').config();
const authRoutes=require('./routes/auth');
const taskRoutes=require('./routes/task');
const userRoutes=require('./routes/users');
const app=express();

app.use(cors())
app.use(express.json())
mongoose.connect("mongodb://localhost:27017/taskmanager")
.then(()=>console.log('mongodb connected'))
.catch((err)=>console.log('mongodb connection error',err))

app.use('/api/auth',authRoutes)
app.use('/api/tasks',taskRoutes)
app.use('/api/users',userRoutes)

app.listen(5000,()=>console.log(`server is running on port 5000`))

