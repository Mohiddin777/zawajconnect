import React,{useState,useEffect} from 'react'
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'

const ADMIN_USER='Mudhasir', ADMIN_PASS='BB2026_47'
export default function Admin(){
  const [user,setUser]=useState(''); const [pass,setPass]=useState(''); const [logged,setLogged]=useState(false)
  const [price,setPrice]=useState(49900); const [rows,setRows]=useState([])
  useEffect(()=>{if(logged) loadUsers(); if(logged) loadSettings()},[logged])
  async function loadSettings(){try{const d=await getDoc(doc(db,'settings','global')); if(d.exists()) setPrice(d.data().price)}catch(e){console.error(e)}}
  async function save(){await setDoc(doc(db,'settings','global'),{price}); alert('Saved')}
  async function loadUsers(){try{const snap=await getDocs(collection(db,'users')); setRows(snap.docs.map(d=>({id:d.id,...d.data()})))}catch(e){console.error(e)}}
  async function toggle(id,current){await updateDoc(doc(db,'users',id),{paid:!current}); loadUsers()}
  function login(e){e.preventDefault(); if(user===ADMIN_USER&&pass===ADMIN_PASS) setLogged(true); else alert('Invalid')}
  if(!logged) return (<form onSubmit={login} className="max-w-sm mx-auto bg-white p-6 rounded shadow"><h3>Admin Login</h3><input placeholder="username" value={user} onChange={e=>setUser(e.target.value)} className="w-full mt-3 p-2 border"/><input placeholder="password" type="password" value={pass} onChange={e=>setPass(e.target.value)} className="w-full mt-3 p-2 border"/><button className="mt-3 px-4 py-2 bg-primary text-white rounded">Login</button></form>)
  return (<div><h3>Admin Panel</h3><div className="mt-4 bg-white p-4 rounded shadow"><h4>Settings</h4><div className="mt-2 flex items-center gap-2"><input type="number" value={price} onChange={e=>setPrice(parseInt(e.target.value||0))} className="p-2 border rounded w-40"/><button onClick={save} className="px-3 py-1 bg-gold text-white rounded">Save Price</button><div className="text-sm text-gray-600 ml-2">₹{(price/100).toFixed(2)}</div></div></div><div className="mt-6 overflow-x-auto"><table className="w-full bg-white rounded shadow"><thead><tr className="text-left"><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Paid</th><th className="p-2">Actions</th></tr></thead><tbody>{rows.map(r=>(<tr key={r.id} className="border-t"><td className="p-2">{r.name}</td><td className="p-2">{r.email}</td><td className="p-2">{r.paid? 'Yes':'No'}</td><td className="p-2"><button onClick={()=>toggle(r.id,r.paid)} className="px-2 py-1 border rounded">Toggle Paid</button></td></tr>))}</tbody></table></div></div>)}
