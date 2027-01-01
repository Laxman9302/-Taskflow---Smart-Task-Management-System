import {afterAll,beforeAll,beforeEach,describe,expect,it} from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import {MongoMemoryServer} from 'mongodb-memory-server';
import {app,Task} from '../server.js';

let mongo;

beforeAll(async()=>{
  mongo=await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async()=>{
  await Task.deleteMany({});
});

afterAll(async()=>{
  await mongoose.disconnect();
  await mongo.stop();
});

const validTask={
  title:'Write API tests',
  description:'Cover task endpoints',
  priority:'High',
  status:'In progress',
  deadline:'2027-01-15'
};

describe('Task REST API',()=>{
  it('GET /api/tasks returns an empty list with 200',async()=>{
    const response=await request(app).get('/api/tasks');
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('POST /api/tasks creates and persists a task with 201',async()=>{
    const response=await request(app).post('/api/tasks').send(validTask);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({...validTask,deadline:'2027-01-15T00:00:00.000Z'});
    expect(await Task.countDocuments()).toBe(1);
    expect(await Task.findById(response.body._id)).not.toBeNull();
  });

  it('GET /api/tasks lists stored tasks newest first with 200',async()=>{
    const older=await Task.create({title:'Older task'});
    const newer=await Task.create({title:'Newer task'});
    const response=await request(app).get('/api/tasks');
    expect(response.status).toBe(200);
    expect(response.body.map(task=>task._id)).toEqual([newer.id,older.id]);
  });

  it('GET /api/tasks/:id returns a task with 200',async()=>{
    const task=await Task.create({title:'Read this task'});
    const response=await request(app).get(`/api/tasks/${task.id}`);
    expect(response.status).toBe(200);
    expect(response.body._id).toBe(task.id);
  });

  it('PUT /api/tasks/:id updates and persists a task with 200',async()=>{
    const task=await Task.create({title:'Before update'});
    const response=await request(app).put(`/api/tasks/${task.id}`).send({title:'After update',status:'Completed'});
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({title:'After update',status:'Completed'});
    expect((await Task.findById(task.id)).title).toBe('After update');
  });

  it('DELETE /api/tasks/:id removes a task and returns 204',async()=>{
    const task=await Task.create({title:'Delete this task'});
    const response=await request(app).delete(`/api/tasks/${task.id}`);
    expect(response.status).toBe(204);
    expect(await Task.findById(task.id)).toBeNull();
  });

  it.each([
    ['GET',id=>request(app).get(`/api/tasks/${id}`)],
    ['PUT',id=>request(app).put(`/api/tasks/${id}`).send({title:'Update'})],
    ['DELETE',id=>request(app).delete(`/api/tasks/${id}`)]
  ])('%s rejects a malformed ObjectId with 400',async(_method,sendRequest)=>{
    const response=await sendRequest('not-an-object-id');
    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/invalid task id/i);
  });

  it.each([
    ['GET',id=>request(app).get(`/api/tasks/${id}`)],
    ['PUT',id=>request(app).put(`/api/tasks/${id}`).send({title:'Update'})],
    ['DELETE',id=>request(app).delete(`/api/tasks/${id}`)]
  ])('%s returns 404 for a valid but missing ObjectId',async(_method,sendRequest)=>{
    const missingId=new mongoose.Types.ObjectId().toString();
    const response=await sendRequest(missingId);
    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Task not found');
  });

  it.each([
    ['empty object',{}],
    ['unknown fields',{unexpected:'value'}],
    ['null',null],
    ['array',[]]
  ])('POST /api/tasks rejects a %s body with 400',async(_label,body)=>{
    const response=await request(app).post('/api/tasks').send(body);
    expect(response.status).toBe(400);
    expect(await Task.countDocuments()).toBe(0);
  });

  it.each([
    ['empty', ''],
    ['whitespace-only', '   \t ']
  ])('POST /api/tasks rejects an %s title with 400',async(_label,title)=>{
    const response=await request(app).post('/api/tasks').send({title});
    expect(response.status).toBe(400);
    expect(await Task.countDocuments()).toBe(0);
  });

  it.each([
    ['empty', ''],
    ['whitespace-only', '   \t ']
  ])('PUT /api/tasks/:id rejects an %s title with 400',async(_label,title)=>{
    const task=await Task.create({title:'Original title'});
    const response=await request(app).put(`/api/tasks/${task.id}`).send({title});
    expect(response.status).toBe(400);
    expect((await Task.findById(task.id)).title).toBe('Original title');
  });

  it.each([
    ['empty object',{}],
    ['unknown fields',{unexpected:'value'}],
    ['null',null],
    ['array',[]]
  ])('PUT /api/tasks/:id rejects a %s body with 400',async(_label,body)=>{
    const task=await Task.create({title:'Original title'});
    const response=await request(app).put(`/api/tasks/${task.id}`).send(body);
    expect(response.status).toBe(400);
    expect((await Task.findById(task.id)).title).toBe('Original title');
  });

  it('POST /api/tasks rejects malformed JSON with 400',async()=>{
    const response=await request(app)
      .post('/api/tasks')
      .set('Content-Type','application/json')
      .send('{"title":');
    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/invalid json/i);
  });

  it('PUT /api/tasks/:id rejects malformed JSON with 400',async()=>{
    const task=await Task.create({title:'Original title'});
    const response=await request(app)
      .put(`/api/tasks/${task.id}`)
      .set('Content-Type','application/json')
      .send('{"title":');
    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/invalid json/i);
    expect((await Task.findById(task.id)).title).toBe('Original title');
  });

  it.each(['2027-02-30','tomorrow','2027-1-05',1735689600000])(
    'POST /api/tasks rejects invalid deadline %s with 400',
    async deadline=>{
      const response=await request(app).post('/api/tasks').send({title:'Invalid deadline',deadline});
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(/deadline/i);
    }
  );

  it('POST /api/tasks accepts an empty deadline as null',async()=>{
    const response=await request(app).post('/api/tasks').send({title:'No deadline',deadline:''});
    expect(response.status).toBe(201);
    expect(response.body.deadline).toBeNull();
  });

  it('POST /api/tasks rejects invalid priority with 400',async()=>{
    const response=await request(app).post('/api/tasks').send({...validTask,priority:'Urgent'});
    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/priority/i);
  });

  it('POST /api/tasks rejects invalid status with 400',async()=>{
    const response=await request(app).post('/api/tasks').send({...validTask,status:'Blocked'});
    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/status/i);
  });

  it.each([
    ['priority',{priority:'Urgent'}],
    ['status',{status:'Blocked'}],
    ['deadline',{deadline:'2027-02-30'}]
  ])('PUT /api/tasks/:id rejects invalid %s with 400 and preserves stored values',async(_field,changes)=>{
    const task=await Task.create({title:'Stable task',priority:'Low',status:'Pending'});
    const response=await request(app).put(`/api/tasks/${task.id}`).send(changes);
    expect(response.status).toBe(400);
    const stored=await Task.findById(task.id);
    expect(stored.title).toBe('Stable task');
    expect(stored.priority).toBe('Low');
    expect(stored.status).toBe('Pending');
  });
});
