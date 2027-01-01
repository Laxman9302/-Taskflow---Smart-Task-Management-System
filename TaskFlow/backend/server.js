import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const app = express();
app.use(cors({origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'}));
app.use(express.json());
const Task = mongoose.model('Task', new mongoose.Schema({title:{type:String,required:true,trim:true,maxlength:120},description:{type:String,default:'',maxlength:1000},priority:{type:String,enum:['Low','Medium','High'],default:'Medium'},status:{type:String,enum:['Pending','In progress','Completed'],default:'Pending'},deadline:{type:Date,default:null}}, {timestamps:true}));
const wrap = fn => (req,res,next)=>Promise.resolve().then(()=>fn(req,res)).catch(next);
const badRequest = message => Object.assign(new Error(message), {status:400});
const validateId = id => {
  if (!mongoose.isObjectIdOrHexString(id)) throw badRequest('Invalid task ID.');
};
const fields = body => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('Request body must be a JSON object.');
  }
  const taskFields = ['title','description','priority','status','deadline'];
  if (!taskFields.some(key=>Object.hasOwn(body,key))) {
    throw badRequest('Request body must include at least one task field.');
  }
  const values = Object.fromEntries(taskFields.filter(key=>Object.hasOwn(body,key)).map(key=>[key,body[key]]));
  if (Object.hasOwn(values,'title')) {
    if (typeof values.title !== 'string' || !values.title.trim()) {
      throw badRequest('Title must not be empty.');
    }
    values.title = values.title.trim();
  }
  if (Object.hasOwn(values,'deadline')) {
    const deadline = values.deadline;
    if (deadline === '' || deadline === null) {
      values.deadline = null;
    } else {
      const parsed = typeof deadline === 'string' ? new Date(`${deadline}T00:00:00.000Z`) : null;
      if (!parsed || !/^\d{4}-\d{2}-\d{2}$/.test(deadline) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0,10) !== deadline) {
        throw badRequest('Deadline must be a valid date in YYYY-MM-DD format.');
      }
    }
  }
  return values;
};
app.get('/api/tasks',wrap(async(req,res)=>res.json(await Task.find().sort({createdAt:-1}))));
app.get('/api/tasks/:id',wrap(async(req,res)=>{validateId(req.params.id);const t=await Task.findById(req.params.id);res.status(t?200:404).json(t||{message:'Task not found'});}));
app.post('/api/tasks',wrap(async(req,res)=>res.status(201).json(await Task.create(fields(req.body)))));
app.put('/api/tasks/:id',wrap(async(req,res)=>{validateId(req.params.id);const t=await Task.findByIdAndUpdate(req.params.id,fields(req.body),{returnDocument:'after',runValidators:true});res.status(t?200:404).json(t||{message:'Task not found'});}));
app.delete('/api/tasks/:id',wrap(async(req,res)=>{validateId(req.params.id);const t=await Task.findByIdAndDelete(req.params.id);if(!t)return res.status(404).json({message:'Task not found'});res.sendStatus(204);}));
app.use((err,req,res,next)=>{
  const status = err.type === 'entity.parse.failed' ? 400 : err.type === 'entity.too.large' ? 413 :
    err.status === 400 || ['ValidationError','CastError'].includes(err.name) ? 400 :
    err.status === 404 ? 404 : 500;
  const message = status === 400 ? (err.type === 'entity.parse.failed' ? 'Request body contains invalid JSON.' : err.message) :
    status === 413 ? 'Request body is too large.' : status === 404 ? err.message : 'Server error.';
  res.status(status).json({message});
});
export {app,Task};

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskflow');
    app.listen(process.env.PORT||5000,()=>console.log('TaskFlow API ready'));
  } catch(e) {
    console.error(e.message);
    process.exit(1);
  }
}
