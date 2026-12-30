import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';
const app = express();
app.use(cors({origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'}));
app.use(express.json());
const Task = mongoose.model('Task', new mongoose.Schema({title:{type:String,required:true,trim:true,maxlength:120},description:{type:String,default:'',maxlength:1000},priority:{type:String,enum:['Low','Medium','High'],default:'Medium'},status:{type:String,enum:['Pending','In progress','Completed'],default:'Pending'},deadline:{type:Date,default:null}}, {timestamps:true}));
const wrap = fn => (req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
const fields = body => Object.fromEntries(['title','description','priority','status','deadline'].filter(k=>Object.hasOwn(body,k)).map(k=>[k,body[k]]));
app.get('/api/tasks',wrap(async(req,res)=>res.json(await Task.find().sort({createdAt:-1}))));
app.get('/api/tasks/:id',wrap(async(req,res)=>{const t=await Task.findById(req.params.id);res.status(t?200:404).json(t||{message:'Task not found'});}));
app.post('/api/tasks',wrap(async(req,res)=>res.status(201).json(await Task.create(fields(req.body)))));
app.put('/api/tasks/:id',wrap(async(req,res)=>{const t=await Task.findByIdAndUpdate(req.params.id,fields(req.body),{new:true,runValidators:true});res.status(t?200:404).json(t||{message:'Task not found'});}));
app.delete('/api/tasks/:id',wrap(async(req,res)=>{const t=await Task.findByIdAndDelete(req.params.id);if(!t)return res.status(404).json({message:'Task not found'});res.sendStatus(204);}));
app.use((err,req,res,next)=>{const bad=['ValidationError','CastError'].includes(err.name)||err.status===400;res.status(bad?400:500).json({message:bad?err.message:'Server error'});});
try {await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskflow');app.listen(process.env.PORT||5000,()=>console.log('TaskFlow API ready'));} catch(e){console.error(e.message);process.exit(1);}
