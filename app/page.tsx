'use client'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'

export default function RussellSandwich() {
  const [sucursal, setSucursal] = useState(1) // 1: Kennedy, 2: Villa Alameda
  const [productos, setProductos] = useState<any[]>([])
  const [carrito, setCarrito] = useState<{ [key: number]: number }>({})
  const [cargando, setCargando] = useState(true)

  useEffect(() => { obtenerMenu() }, [sucursal])

  async function obtenerMenu() {
    setCargando(true)
    const { data } = await supabase.from('productos_russell').select('*').eq('sucursal', sucursal)
    setProductos(data || [])
    setCargando(false)
  }

  const actualizarCantidad = (id: number, delta: number) => {
    setCarrito(prev => {
      const nuevaCant = (prev[id] || 0) + delta
      if (nuevaCant <= 0) {
        const { [id]: _, ...resto } = prev
        return resto
      }
      return { ...prev, [id]: nuevaCant }
    })
  }

  const totalCarrito = productos.reduce((acc, p) => acc + (p.precio * (carrito[p.id] || 0)), 0)

  const enviarPedido = () => {
    const items = productos
      .filter(p => carrito[p.id])
      .map(p => `${carrito[p.id]}x ${p.nombre}`)
      .join(', ')

    const numeroWsp = sucursal === 1 ? "56967551281" : "56972399499"
    const nombreLocal = sucursal === 1 ? "Kennedy" : "Villa Alameda"

    const mensaje = encodeURIComponent(`¡Hola Russell! Quiero pedir para ${nombreLocal}: ${items}. Total: $${totalCarrito}`)
    window.open(`https://wa.me/${numeroWsp}?text=${mensaje}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white font-sans selection:bg-yellow-500">

      {/* ESTILOS PARA LA ANIMACIÓN DEL NEÓN */}
      <style jsx global>{`
        @keyframes flicker {
          0%, 18%, 22%, 25%, 53%, 57%, 100% {
            text-shadow: 0 0 4px #fff, 0 0 11px #fff, 0 0 19px #fff, 0 0 40px #f09, 0 0 80px #f09;
            opacity: 1;
          }
          20%, 24%, 55% { text-shadow: none; opacity: 0.5; }
        }
        .neon-text { animation: flicker 3s infinite alternate; }
      `}</style>

      {/* HEADER */}
      <header className="bg-[#222] p-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 border-b border-white/5 sticky top-0 z-50">
        <div className="flex items-center gap-5">
          <img src="/logo.png" alt="Logo Russell" className="h-16 w-16 md:h-20 md:w-20 rounded-full object-cover border-2 border-yellow-500 shadow-xl" />
          <div>
            <h1 className="text-3xl md:text-4xl font-black italic uppercase tracking-tighter leading-none">
              RUSSELL <br className="hidden md:block" /> <span className="text-white">SANDWICH</span>
            </h1>
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-stone-400 mt-2 italic">Burgers & Fast Food</p>
          </div>
        </div>

        <div className="flex bg-black/40 p-1.5 rounded-full border border-white/10">
          <button onClick={() => setSucursal(1)} className={`px-6 py-2 rounded-full text-[10px] font-black transition-all ${sucursal === 1 ? 'bg-yellow-500 text-black shadow-lg' : 'text-stone-500 hover:text-white'}`}>KENNEDY</button>
          <button onClick={() => setSucursal(2)} className={`px-6 py-2 rounded-full text-[10px] font-black transition-all ${sucursal === 2 ? 'bg-yellow-500 text-black shadow-lg' : 'text-stone-500 hover:text-white'}`}>VILLA ALAMEDA</button>
        </div>
      </header>

      {/* HERO */}
      <section className="relative h-[40vh] flex flex-col justify-center items-center overflow-hidden">
        <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover opacity-30">
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>

        {/* LETRERO NEÓN (Creativo en la esquina) */}
        <div className="absolute top-8 right-8 z-20 transform rotate-12 md:rotate-6">
          <div className="border-2 border-[#f09] p-2 rounded-lg rotate-[-5deg] shadow-[0_0_15px_#f09]">
            <span className="neon-text text-[#f09] font-black italic text-xl md:text-2xl uppercase tracking-widest">
              OPEN 24HRS
            </span>
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a1a]/50 via-transparent to-[#1a1a1a]"></div>
        <div className="relative z-10 text-center px-6">
          <h2 className="text-4xl md:text-6xl font-black mb-4 uppercase italic">¡Siente el sabor de la calle!</h2>
          <p className="text-stone-300 font-medium tracking-wide">Hecho para los verdaderos amantes del buen comer</p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="max-w-[100vw] px-4 md:px-12 py-12 grid grid-cols-1 lg:grid-cols-5 gap-12">
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
          {productos.map((p) => (
            <div key={p.id} className="group bg-[#222] rounded-[2.5rem] p-4 border border-white/5 flex flex-col hover:border-yellow-500/30 transition-all relative">

              {p.oferta && (
                <div className="absolute -top-3 -right-1 z-30 bg-red-600 text-white flex items-center gap-1 px-3 py-1.5 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.6)] animate-bounce border-2 border-white">
                  <span className="text-[10px] font-black italic uppercase tracking-tighter">OFERTA</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-1.336-1.15-2.103a15.632 15.632 0 01-.405-1.394z" clipRule="evenodd" />
                  </svg>
                </div>
              )}

              <div className="relative aspect-square mb-6 rounded-[2rem] overflow-hidden shadow-2xl">
                <img src={p.imagen_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.nombre} />
                <div className="absolute bottom-4 left-4 bg-yellow-500 text-black px-3 py-1 rounded-lg font-black text-sm shadow-xl">
                  ${p.precio}
                </div>
              </div>
              <h3 className="text-xl font-black mb-2 uppercase italic px-2">{p.nombre}</h3>
              <p className="text-stone-500 text-[11px] leading-relaxed mb-6 px-2 line-clamp-3 flex-grow">{p.descripcion}</p>
              <div className="flex items-center justify-between bg-black/40 rounded-2xl p-2 mt-auto">
                <button onClick={() => actualizarCantidad(p.id, -1)} className="w-10 h-10 flex items-center justify-center bg-stone-800 rounded-xl font-bold hover:bg-red-500 transition-colors">-</button>
                <span className="font-black text-lg">{carrito[p.id] || 0}</span>
                <button onClick={() => actualizarCantidad(p.id, 1)} className="w-10 h-10 flex items-center justify-center bg-stone-800 rounded-xl font-bold hover:bg-green-500 transition-colors">+</button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-1 bg-black/30 p-8 rounded-[3rem] border border-white/5 h-fit sticky top-32">
          <h4 className="text-xl font-black uppercase mb-6 italic border-b border-white/10 pb-4 text-center">Tu Orden</h4>
          {Object.keys(carrito).length === 0 ? (
            <p className="text-stone-600 text-sm font-bold uppercase italic text-center">Pídete algo rico...</p>
          ) : (
            <div className="space-y-4">
              {productos.filter(p => carrito[p.id]).map(p => (
                <div key={p.id} className="flex justify-between text-xs font-bold border-b border-white/5 pb-2">
                  <span>{carrito[p.id]}x {p.nombre}</span>
                  <span className="text-yellow-500">${(p.precio * carrito[p.id]).toLocaleString()}</span>
                </div>
              ))}
              <div className="pt-4 flex justify-between items-center border-t border-white/20 font-black">
                <span className="text-xl italic uppercase">Total</span>
                <span className="text-2xl text-yellow-500">${totalCarrito.toLocaleString()}</span>
              </div>
              <button onClick={enviarPedido} className="w-full bg-[#25D366] text-white font-black py-5 rounded-2xl uppercase text-sm hover:scale-105 transition-all shadow-xl shadow-green-900/20">
                Pedir por WhatsApp
              </button>
            </div>
          )}
        </aside>
      </main>

      <footer className="bg-[#151515] mt-20 border-t border-white/5">

        <div className="max-w-7xl mx-auto p-12 md:p-20">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">

            <div className="space-y-12 text-left">

              <div>

                <h4 className="text-3xl font-black mb-6 uppercase italic">Russell Sandwich</h4>

                <p className="text-stone-500 text-sm leading-relaxed max-w-md font-medium">Auténtico sabor de calle preparado con los mejores ingredientes.</p>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                <div>

                  <h5 className="text-yellow-500 font-black uppercase text-sm mb-2 italic">📍 Kennedy</h5>

                  <p className="text-stone-400 text-xs italic">+56 9 6755 1281</p>

                </div>

                <div>

                  <h5 className="text-yellow-500 font-black uppercase text-sm mb-2 italic">📍 Villa Alameda</h5>

                  <p className="text-stone-400 text-xs italic">+56 9 7239 9499</p>

                </div>

              </div>
              {/* Este es el botón para el dueño */}
              {/*<a
                href="/admin"
                className="text-stone-800 hover:text-yellow-500/50 transition-colors text-[9px] uppercase font-bold border border-white/5 px-4 py-1 rounded-full"
              >
                Panel de Control
              </a>*/}
              <a href="/admin" className="cursor-default opacity-100 hover:text-yellow-500/10 transition-colors">
                © 2026 Russell Sandwich
              </a>
            </div>

            <div className="bg-[#222] p-4 rounded-[3rem] border border-white/10 h-[300px]">

              <iframe

                src={sucursal === 1 ? "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2080.391694367799!2d-70.73590163260572!3d-34.135693995281294!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9663430b1e70fe79%3A0xf3fe1442594b8ace!2sRussellSandwich%20Kennedy!5e0!3m2!1ses!2scl!4v1769754982431!5m2!1ses!2scl" : "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d1650.8803183505934!2d-70.764939!3d-34.1524655!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x966343000197a2d1%3A0xd01aff5e852c444c!2sRussell%20Sandiwch!5e0!3m2!1ses!2scl!4v1769755032187!5m2!1ses!2scl"}

                className="w-full h-full rounded-[2.5rem] border-0 opacity-80"

                allowFullScreen={true}

                loading="lazy"

              ></iframe>

            </div>

          </div>

        </div>


      </footer>

    </div>
  )
}