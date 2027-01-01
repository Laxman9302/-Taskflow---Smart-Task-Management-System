import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import axios from 'axios';
import './style.css';
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api'});
const empty={title:'',description:'',priority:'Medium',status:'Pending',deadline:''};
const statuses=['Pending','In progress','Completed'];
const errorMessage=e=>e.response?.data?.message||'Could not connect to the API. Check the backend.';

function App(){
  const [tasks,setTasks]=useState([]);
  const [form,setForm]=useState(empty);
  const [edit,setEdit]=useState(null);
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState('All');
  const [error,setError]=useState('');
  const [loadError,setLoadError]=useState('');
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const busyRef=useRef(false);

  async function loadTasks(){
    setLoading(true);
    setLoadError('');
    try{
      const response=await api.get('/tasks');
      setTasks(response.data);
    }catch(e){
      setLoadError(errorMessage(e));
    }finally{
      setLoading(false);
    }
  }

  useEffect(()=>{loadTasks();},[]);

  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  const matchesFilter=t=>(filter==='All'||t.status===filter)&&
    (t.title+' '+t.description).toLowerCase().includes(search.toLowerCase());
  const visibleTasks=tasks.filter(matchesFilter);

  async function save(e){
    e.preventDefault();
    if(busyRef.current)return;
    busyRef.current=true;
    setBusy(true);
    setError('');
    try{
      const payload={...form,deadline:form.deadline||null};
      const response=edit
        ? await api.put('/tasks/'+edit,payload)
        : await api.post('/tasks',payload);
      setTasks(current=>edit
        ? current.map(task=>task._id===edit?response.data:task)
        : [response.data,...current]);
      setEdit(null);
      setForm(empty);
    }catch(e){
      setError(errorMessage(e));
    }finally{
      busyRef.current=false;
      setBusy(false);
    }
  }

  async function remove(id){
    if(!confirm('Delete this task?'))return;
    setBusy(true);
    setError('');
    try{
      await api.delete('/tasks/'+id);
      setTasks(current=>current.filter(task=>task._id!==id));
      if(edit===id){
        setEdit(null);
        setForm(empty);
      }
    }catch(e){
      setError(errorMessage(e));
    }finally{
      setBusy(false);
    }
  }

  return <main>
    <header><h1>TaskFlow</h1><p>Plan your work. Track your progress.</p></header>
    <section className="stats">
      {['Total',...statuses].map(status=><article key={status}>
        <small>{status}</small>
        <h2>{status==='Total'?tasks.length:tasks.filter(task=>task.status===status).length}</h2>
      </article>)}
    </section>
    {error&&<p role="alert" className="error">{error}</p>}
    <section className="panel">
      <h2>{edit?'Edit task':'Create a task'}</h2>
      <form onSubmit={save}>
        <label>Title<input name="title" required maxLength={120} value={form.title} onChange={change}/></label>
        <label>Description<textarea name="description" maxLength={1000} value={form.description} onChange={change}/></label>
        <div className="fields">
          <label>Priority<select name="priority" value={form.priority} onChange={change}>
            {['Low','Medium','High'].map(priority=><option key={priority}>{priority}</option>)}
          </select></label>
          <label>Status<select name="status" value={form.status} onChange={change}>
            {statuses.map(status=><option key={status}>{status}</option>)}
          </select></label>
          <label>Deadline<input type="date" name="deadline" value={form.deadline} onChange={change}/></label>
        </div>
        <button disabled={busy||loading}>{busy?'Saving...':edit?'Save changes':'Add task'}</button>
        {edit&&<button type="button" className="secondary" onClick={()=>{setEdit(null);setForm(empty);}}>Cancel</button>}
      </form>
    </section>
    <section className="panel">
      <h2>My tasks</h2>
      <div className="fields">
        <input aria-label="Search tasks" placeholder="Search tasks" value={search} onChange={e=>setSearch(e.target.value)}/>
        <select aria-label="Filter status" value={filter} onChange={e=>setFilter(e.target.value)}>
          {['All',...statuses].map(status=><option key={status}>{status}</option>)}
        </select>
      </div>
      {loading&&<p role="status" aria-live="polite">Loading tasks...</p>}
      {!loading&&loadError&&<div role="alert" className="error">
        <p>{loadError}</p>
        <button type="button" disabled={loading} onClick={loadTasks}>Retry loading tasks</button>
      </div>}
      {!loading&&!loadError&&visibleTasks.map(task=><article className="task" key={task._id}>
        <div>
          <h3>{task.title}</h3>
          <p>{task.description}</p>
          <small>{task.priority} priority · {task.status} · {task.deadline?.slice(0,10)||'No deadline'}</small>
        </div>
        <div className="task-actions">
          <button disabled={busy} onClick={()=>{
            setEdit(task._id);
            setForm({title:task.title,description:task.description,priority:task.priority,status:task.status,deadline:task.deadline?.slice(0,10)||''});
            window.scrollTo({top:0,behavior:'smooth'});
          }}>Edit</button>{' '}
          <button className="secondary" disabled={busy} onClick={()=>remove(task._id)}>Delete</button>
        </div>
      </article>)}
      {!loading&&!loadError&&visibleTasks.length===0&&<p>No matching tasks.</p>}
    </section>
  </main>;
}

createRoot(document.getElementById('root')).render(<App/>);
