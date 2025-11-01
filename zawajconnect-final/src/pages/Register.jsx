import React, {useState,useEffect} from 'react'
import axios from 'axios'
export default function Register(){
  const [name,setName]=useState('')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [price,setPrice]=useState(0)
  useEffect(()=>{axios.get('/server/settings').then(r=>{if(r.data) setPrice(r.data.amount/100)}).catch(()=>{})},[])
  async function submit(e){e.preventDefault(); const payload={name,email,password}; try{const res=await axios.post('/server/create-checkout', payload); alert('Redirecting to Stripe...'); window.location.href='https://checkout.stripe.com/pay/'+res.data.sessionId}catch(e){localStorage.setItem('pendingRegistration',JSON.stringify({name,email,password}));alert('Fallback saved')}}
  return (<form onSubmit={submit} className="max-w-md mx-auto bg-white p-6 rounded shadow"><h2 className="text-xl">Register</h2><input required placeholder="Name" onChange={e=>setName(e.target.value)} className="w-full mt-3 p-2 border"/><input required placeholder="Email" onChange={e=>setEmail(e.target.value)} className="w-full mt-3 p-2 border"/><input required placeholder="Password" type="password" onChange={e=>setPassword(e.target.value)} className="w-full mt-3 p-2 border"/><p className="mt-3">Price: ₹{price}</p><button className="mt-4 px-4 py-2 bg-primary text-white rounded">Pay & Register</button></form>)}
