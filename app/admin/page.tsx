'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminRussell() {
    const [autorizado, setAutorizado] = useState(false)
    const [password, setPassword] = useState('')
    const [productos, setProductos] = useState<any[]>([])
    const [editando, setEditando] = useState<any>(null)
    const [cargandoImagen, setCargandoImagen] = useState(false)
    const [nuevoProducto, setNuevoProducto] = useState({
        nombre: '', precio: '', descripcion: '', sucursal: '1', imagen_url: '', oferta: false
    })

    useEffect(() => {
        if (autorizado) obtenerProductos()
    }, [autorizado])

    async function obtenerProductos() {
        const { data } = await supabase.from('productos_russell').select('*').order('id', { ascending: false })
        setProductos(data || [])
    }

    async function subirImagen(e: any) {
        const archivo = e.target.files[0]
        if (!archivo) return

        setCargandoImagen(true)
        const extension = archivo.name.split('.').pop()
        const nombreLimpio = `${Date.now()}.${extension}`

        const { data, error } = await supabase.storage
            .from('imagenes_russell')
            .upload(nombreLimpio, archivo)

        if (error) {
            console.error(error)
            alert("Error: Revisa que el bucket 'imagenes_russell' sea público en Supabase")
            setCargandoImagen(false)
        } else {
            const { data: urlData } = supabase.storage
                .from('imagenes_russell')
                .getPublicUrl(nombreLimpio)

            setNuevoProducto(prev => ({ ...prev, imagen_url: urlData.publicUrl }))
            setCargandoImagen(false)
        }
    }

    const verificarPassword = (e: any) => {
        e.preventDefault()
        if (password === 'Russell2026') {
            setAutorizado(true)
        } else {
            alert('Clave incorrecta')
        }
    }

    const manejarSubida = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!nuevoProducto.imagen_url) return alert('Espera a que la imagen cargue')

        const payload = {
            nombre: nuevoProducto.nombre,
            precio: Number(nuevoProducto.precio),
            descripcion: nuevoProducto.descripcion,
            imagen_url: nuevoProducto.imagen_url,
            oferta: nuevoProducto.oferta
        }

        if (editando) {
            await supabase.from('productos_russell').update(payload).eq('id', editando.id)
        } else {
            if (nuevoProducto.sucursal === '3') {
                await supabase.from('productos_russell').insert([{ ...payload, sucursal: 1 }, { ...payload, sucursal: 2 }])
            } else {
                await supabase.from('productos_russell').insert([{ ...payload, sucursal: Number(nuevoProducto.sucursal) }])
            }
        }

        setNuevoProducto({ nombre: '', precio: '', descripcion: '', sucursal: '1', imagen_url: '', oferta: false })
        setEditando(null)
        const input = document.getElementById('file-input') as HTMLInputElement
        if (input) input.value = ''
        obtenerProductos()
    }

    const borrarProducto = async (id: number) => {
        if (confirm('¿Eliminar sándwich?')) {
            await supabase.from('productos_russell').delete().eq('id', id)
            obtenerProductos()
        }
    }

    // PANTALLA DE LOGIN
    if (!autorizado) {
        return (
            <div className="min-h-screen bg-[#121212] flex items-center justify-center p-6 text-white">
                <form onSubmit={verificarPassword} className="bg-[#1a1a1a] p-8 rounded-[2rem] border border-white/5 shadow-2xl w-full max-w-md text-center">
                    <h2 className="text-2xl font-black italic uppercase text-yellow-500 mb-6">Panel Russell</h2>
                    <input
                        type="password"
                        placeholder="Introduce la Clave"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-black/50 p-4 rounded-xl border border-white/5 outline-none focus:border-yellow-500 mb-4 text-center"
                    />
                    <button type="submit" className="w-full bg-yellow-500 text-black font-black p-4 rounded-xl uppercase tracking-widest hover:bg-white transition-all">
                        Ingresar
                    </button>
                </form>
            </div>
        )
    }

    // PANEL DE ADMINISTRACIÓN (Tus funciones originales)
    return (
        <div className="p-8 bg-[#121212] min-h-screen text-white font-sans">
            <header className="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
                <h1 className="text-3xl font-black italic uppercase tracking-tighter text-yellow-500">ADMIN RUSSELL</h1>
                <a href="/" className="text-[10px] font-bold border border-white/20 px-4 py-2 rounded-full hover:bg-white hover:text-black transition-all">VOLVER AL MENÚ</a>
            </header>

            <form onSubmit={manejarSubida} className="bg-[#1a1a1a] p-8 rounded-[2.5rem] mb-12 grid grid-cols-1 md:grid-cols-2 gap-6 border border-white/5 shadow-2xl">
                <div className="md:col-span-2 bg-black/40 p-6 rounded-2xl border border-dashed border-white/10 text-center">
                    <input id="file-input" type="file" onChange={subirImagen} className="block w-full text-xs text-stone-500 file:mr-4 file:py-2 file:px-6 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-yellow-500 file:text-black cursor-pointer" />
                    {cargandoImagen && <p className="text-yellow-500 text-[10px] font-black mt-3 animate-pulse">SUBIENDO A IMAGENES_RUSSELL...</p>}
                    {nuevoProducto.imagen_url && !cargandoImagen && <p className="text-green-500 text-[10px] font-black mt-3 uppercase italic">✓ FOTO LISTA</p>}
                </div>

                <input type="text" placeholder="Nombre" value={nuevoProducto.nombre} onChange={e => setNuevoProducto({ ...nuevoProducto, nombre: e.target.value })} className="bg-black/50 p-4 rounded-xl border border-white/5 outline-none focus:border-yellow-500" required />
                <input type="number" placeholder="Precio" value={nuevoProducto.precio} onChange={e => setNuevoProducto({ ...nuevoProducto, precio: e.target.value })} className="bg-black/50 p-4 rounded-xl border border-white/5 outline-none focus:border-yellow-500" required />

                <select value={nuevoProducto.sucursal} onChange={e => setNuevoProducto({ ...nuevoProducto, sucursal: e.target.value })} className="bg-black/50 p-4 rounded-xl border border-white/5 font-bold italic outline-none">
                    <option value="1">Kennedy</option>
                    <option value="2">Villa Alameda</option>
                    <option value="3">Ambos Locales</option>
                </select>

                <label className="flex items-center gap-3 cursor-pointer bg-black/30 p-4 rounded-xl border border-white/5 hover:bg-black/50 transition-all">
                    <input type="checkbox" checked={nuevoProducto.oferta} onChange={e => setNuevoProducto({ ...nuevoProducto, oferta: e.target.checked })} className="w-5 h-5 accent-red-600" />
                    <span className="text-xs font-black uppercase italic tracking-widest text-red-500">🔥 Marcar como Oferta</span>
                </label>

                <textarea placeholder="Descripción (Ingredientes)" value={nuevoProducto.descripcion} onChange={e => setNuevoProducto({ ...nuevoProducto, descripcion: e.target.value })} className="bg-black/50 p-4 rounded-xl border border-white/5 md:col-span-2 h-20 outline-none focus:border-yellow-500" />

                <button type="submit" disabled={cargandoImagen} className={`md:col-span-2 p-5 rounded-2xl uppercase font-black tracking-widest transition-all ${cargandoImagen ? 'bg-zinc-800' : 'bg-yellow-500 text-black hover:bg-white shadow-xl hover:scale-[1.01]'}`}>
                    {editando ? 'GUARDAR CAMBIOS' : 'PUBLICAR AHORA'}
                </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {[1, 2].map((suc) => (
                    <section key={suc} className="bg-black/20 p-6 rounded-[2rem] border border-white/5">
                        <h2 className="text-xl font-black uppercase italic mb-6 text-yellow-500">📍 {suc === 1 ? 'Kennedy' : 'Villa Alameda'}</h2>
                        <div className="space-y-3">
                            {productos.filter(p => p.sucursal === suc).map(p => (
                                <div key={p.id} className="bg-[#1a1a1a] p-3 rounded-xl flex items-center gap-4 border border-white/5 hover:border-white/20 transition-all">
                                    <img src={p.imagen_url} className="w-12 h-12 rounded-lg object-cover shadow-lg" />
                                    <div className="flex-grow text-[11px] font-black uppercase italic leading-none">
                                        {p.nombre} {p.oferta && <span className="text-red-500 ml-1">🔥</span>}
                                        <p className="text-yellow-500 mt-1 font-bold text-[10px]">${p.precio}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => { setEditando(p); setNuevoProducto({ ...p, sucursal: p.sucursal.toString() }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="bg-blue-600 p-2 rounded-lg text-[9px] font-black uppercase hover:bg-blue-500">Edit</button>
                                        <button onClick={() => borrarProducto(p.id)} className="bg-red-600 p-2 rounded-lg text-[9px] font-black uppercase hover:bg-red-500">Del</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    )
}