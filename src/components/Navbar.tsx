import React from 'react'
import { Link } from 'wouter'

export default function Navbar(){
  return (
    <nav className="w-full border-b bg-white/60 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-semibold">About Market</Link>
        <div className="flex items-center gap-4">
          <Link href="/marketplace" className="text-sm hover:underline">Store</Link>
          <Link href="/recordings" className="text-sm hover:underline">Recordings</Link>
          <Link href="/group-sessions" className="text-sm hover:underline">Support</Link>
        </div>
      </div>
    </nav>
  )
}
