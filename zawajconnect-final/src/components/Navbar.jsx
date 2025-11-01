import React from 'react'
import { Link } from 'react-router-dom'
export default function Navbar(){return (
<header className="bg-white shadow"><div className="container px-4 py-4 flex items-center justify-between"><Link to="/" className="font-semibold text-lg">Zawaj Connect</Link><nav><Link to="/register" className="mr-4">Register</Link><Link to="/admin">Admin</Link></nav></div></header>)}
