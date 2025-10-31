import React from 'react'

export function DebugInfo() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
  
  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded text-xs max-w-sm">
      <h3 className="font-bold mb-2">Debug Info</h3>
      <p>Supabase URL: {supabaseUrl ? '✓ Configurado' : '✗ No configurado'}</p>
      <p>Supabase Key: {supabaseKey ? '✓ Configurado' : '✗ No configurado'}</p>
      <p>Env Mode: {import.meta.env.MODE}</p>
    </div>
  )
}