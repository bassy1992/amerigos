import { useEffect, useRef, useState } from 'react'
import { InformationPage, ProductPage, pageLinks } from './StorePages'
import CheckoutPage from './CheckoutPage'
import { api, cartQuantities, type CartResponse, type CheckoutCustomer, type Product } from './api'

type IconName = 'search' | 'cart' | 'heart' | 'user' | 'grid' | 'pin' | 'chevron' | 'close' | 'truck' | 'bag' | 'arrow'
function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    cart: <><path d="M2 3h3l3 12h11l3-9H6M9 19h.01M19 19h.01" /><circle cx="9" cy="20" r="1" /><circle cx="19" cy="20" r="1" /></>,
    heart: <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 6l-1.1-1.2a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z" />,
    user: <><circle cx="12" cy="7" r="4" /><path d="M4 22v-3a8 8 0 0 1 16 0v3" /></>,
    grid: <>{[3, 14].map(x => [3, 14].map(y => <rect key={`${x}-${y}`} x={x} y={y} width="7" height="7" rx="1" />))}</>,
    pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    truck: <><path d="M2 5h12v12H2zM14 10h4l4 4v3h-8" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
    bag: <><path d="M4 7h16l1 14H3L4 7Z" /><path d="M8 8V6a4 4 0 0 1 8 0v2" /></>,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
const photo = (id: string, w = 500) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`
const sampleProducts = [
  { id: 1, name: 'Beautiful 6 qt. Touchscreen Air Fryer, Sage Green by Drew Barrymore', price: 59, old: 79, category: 'Home', image: photo('photo-1626082927389-6cd097cdc6ec'), badge: 'Price drop', rating: '4.7', reviews: '2,418' },
  { id: 2, name: 'JBL Tune 510BT Wireless On-Ear Bluetooth Headphones, Black', price: 29.95, old: 49.95, category: 'Electronics', image: photo('photo-1546435770-a3e426bf472b'), badge: 'Price drop', rating: '4.6', reviews: '8,205' },
  { id: 3, name: 'LEGO Classic Medium Creative Brick Box Building Set, 484 Pieces', price: 24.97, old: 34.99, category: 'Toys', image: photo('photo-1587654780291-39c9404d746b'), badge: 'Best seller', rating: '4.9', reviews: '1,763' },
  { id: 4, name: 'Women’s Relaxed Cotton Crewneck T-Shirt', price: 8, old: 12, category: 'Fashion', image: photo('photo-1521572163474-6864f9cf17ab'), badge: 'Price drop', rating: '4.5', reviews: '642' },
  { id: 5, name: 'Textured Ceramic Table Lamp, Warm White', price: 16.88, old: 24.88, category: 'Home', image: photo('photo-1507473885765-e6ed057f782c'), badge: 'Price drop', rating: '4.6', reviews: '956' },
  { id: 6, name: 'Portable Waterproof Bluetooth Speaker, Blue', price: 19.88, old: 29.88, category: 'Electronics', image: photo('photo-1608043152269-423dbba4e7e1'), badge: 'Special buy', rating: '4.4', reviews: '3,102' },
]
const categories = [
  { name: 'Grocery', image: 'photo-1542838132-92c53300491e' },
  { name: 'Home', image: 'photo-1484101403633-562f891dc89a' },
  { name: 'Fashion', image: 'photo-1483985988355-763728e1935b' },
  { name: 'Electronics', image: 'photo-1505740420928-5e560c06d30e' },
  { name: 'Patio & garden', image: 'photo-1416879595882-3373a0480b5b' },
  { name: 'Beauty', image: 'photo-1596462502278-27bfdc403348' },
  { name: 'Toys', image: 'photo-1558877385-81a1f48ab1a1' },
  { name: 'Sports & outdoors', image: 'photo-1517649763962-0c623066013b' },
  { name: 'Baby', image: 'photo-1519689680058-324335c77eba' },
  { name: 'Pets', image: 'photo-1583337130417-3346a1be7dee' },
]
function Picture({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <div className={`${className} flex items-center justify-center bg-slate-100 p-4 text-center text-sm text-slate-600`}>{alt}</div> : <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />
}
const money = (n: number) => `GH₵${n.toFixed(2)}`
export default function App() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || '/')
  useEffect(() => {
    const navigate = () => { setRoute(window.location.hash.slice(1) || '/'); setPanel(null); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => { document.title = `${route === '/checkout' ? 'Checkout' : route.startsWith('/product/') ? 'Product details' : pageLinks.find(x => `/${x[0]}` === route)?.[1] || 'Shop'} | Amerigoshops` }, [route])
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [panel, setPanel] = useState<'cart' | 'account' | 'location' | 'departments' | 'saved' | null>(null)
  const [products, setProducts] = useState<Product[]>(sampleProducts.map(product => ({ ...product, description: '' })))
  const [catalogResults, setCatalogResults] = useState<Product[]>(sampleProducts.map(product => ({ ...product, description: '' })))
  const [cart, setCart] = useState<Record<number, number>>({})
  const cartRef = useRef<Record<number, number>>({})
  const [saved, setSaved] = useState<number[]>([])
  const savedRef = useRef<number[]>([])
  const [sort, setSort] = useState('featured')
  const [zip, setZip] = useState('95829')
  const [method, setMethod] = useState('Shipping')
  const [notice, setNotice] = useState('')
  const [apiError, setApiError] = useState('')
  const resultsRef = useRef<HTMLElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const cartQueue = useRef<Promise<void>>(Promise.resolve())
  const favoriteQueue = useRef<Promise<void>>(Promise.resolve())
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const total = products.reduce((sum, p) => sum + p.price * (cart[p.id] || 0), 0)
  const showApiError = (reason: unknown) => setApiError(reason instanceof Error ? reason.message : String(reason))
  const applyCart = (response: CartResponse) => {
    const quantities = cartQuantities(response)
    cartRef.current = quantities
    setCart(quantities)
  }
  useEffect(() => {
    api.getProducts().then(results => { setProducts(results); setCatalogResults(results) }).catch(showApiError)
    api.getCart().then(applyCart).catch(showApiError)
    api.getFavorites().then(ids => { savedRef.current = ids; setSaved(ids) }).catch(showApiError)
    api.getDeliveryPreference().then(preference => {
      setMethod(preference.method)
      setZip(preference.zip)
    }).catch(showApiError)
  }, [])
  useEffect(() => {
    let active = true
    api.getProducts({
      q: search,
      category: category === 'All' ? undefined : category,
      ordering: sort === 'low' ? 'price_asc' : sort === 'high' ? 'price_desc' : 'featured',
    }).then(results => {
      if (active) setCatalogResults(results)
    }).catch(error => {
      if (active) showApiError(error)
    })
    return () => { active = false }
  }, [category, search, sort])
  useEffect(() => {
    if (!panel) return
    lastFocus.current = document.activeElement as HTMLElement
    modalRef.current?.focus()
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanel(null)
      if (e.key === 'Tab') {
        const items = modalRef.current?.querySelectorAll<HTMLElement>('button, input, select, [tabindex="0"]')
        if (!items?.length) return
        if (e.shiftKey && (document.activeElement === items[0] || document.activeElement === modalRef.current)) { e.preventDefault(); items[items.length - 1].focus() }
        else if (!e.shiftKey && document.activeElement === items[items.length - 1]) { e.preventDefault(); items[0].focus() }
      }
    }
    document.addEventListener('keydown', handler)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = overflow; lastFocus.current?.focus() }
  }, [panel])
  useEffect(() => { if (notice) { const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer) } }, [notice])
  const browse = (name = 'All', term = '') => { if (route !== '/') window.location.hash = '/'; setCategory(name); setSearch(term); setQuery(term); setPanel(null); setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60) }
  const changeQty = (id: number, delta: number) => {
    const previous = cartRef.current[id] || 0
    const quantity = Math.max(0, previous + delta)
    cartRef.current = { ...cartRef.current, [id]: quantity }
    setCart(cartRef.current)
    const task = cartQueue.current.then(async () => {
      const response = quantity === 0
        ? await api.removeCartItem(id)
        : previous === 0
          ? await api.addCartItem(id, quantity)
          : await api.setCartItem(id, quantity)
      applyCart(response)
      if (delta > 0) setNotice('Added to your cart')
    })
    cartQueue.current = task.then(() => undefined, () => undefined)
    task.catch(async error => {
      showApiError(error)
      try {
        applyCart(await api.getCart())
      } catch (refreshError) {
        showApiError(refreshError)
      }
    })
  }
  const toggleFavorite = (id: number) => {
    const shouldSave = !savedRef.current.includes(id)
    savedRef.current = shouldSave
      ? [...savedRef.current, id]
      : savedRef.current.filter(savedId => savedId !== id)
    setSaved(savedRef.current)
    const task = favoriteQueue.current.then(async () => {
      const ids = await api.setFavorite(id, shouldSave)
      savedRef.current = ids
      setSaved(ids)
    })
    favoriteQueue.current = task.then(() => undefined, () => undefined)
    task.catch(async error => {
      showApiError(error)
      try {
        const ids = await api.getFavorites()
        savedRef.current = ids
        setSaved(ids)
      } catch (refreshError) {
        showApiError(refreshError)
      }
    })
  }
  const completeCheckout = async (
    speed: 'standard' | 'express',
    customer: CheckoutCustomer,
  ) => {
    const receipt = await api.checkout(speed, customer)
    cartRef.current = {}
    setCart({})
    return {
      count: receipt.count,
      total: Number(receipt.total),
      orderNumber: receipt.order_number,
    }
  }
  const saveDeliveryPreference = async () => {
    try {
      const preference = await api.saveDeliveryPreference({ method, zip })
      setMethod(preference.method)
      setZip(preference.zip)
      setPanel(null)
      setNotice(`${preference.method} selected for ${preference.zip}`)
      setApiError('')
    } catch (error) {
      showApiError(error)
    }
  }
  const filtered = catalogResults
  const selectedProduct = route.startsWith('/product/') ? products.find(p => `/product/${p.id}` === route) : undefined
  return <div className="min-h-screen bg-[#f7f9fd] text-[#111b50]">
    <div className="bg-[#090f43] px-4 py-2.5 text-center text-sm text-white">A world of finds. One happy place. <span className="ml-2 text-[#67ddff]">Shop with Ease, Save More.</span></div>
    <header className="border-b border-[#dce3f1] bg-white text-[#111b50]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-3 py-3 sm:gap-4 sm:px-5 sm:py-4 lg:gap-7 lg:px-9">
        <a href="#" aria-label="Amerigoshops home" onClick={() => { setCategory('All'); setSearch(''); setQuery('') }} className="flex shrink-0 items-center gap-3">
          <Picture src="/images/amerigoshops-logo.jpeg" alt="Amerigoshops logo" className="h-12 w-12 rounded-full object-cover sm:h-16 sm:w-16" />
          <span className="text-[21px] font-extrabold tracking-[-1px] sm:text-[28px]">Amerigo<span className="text-[#b94400]">shops</span><span className="hidden text-[12px] font-medium tracking-[1.5px] text-[#53657d] sm:block">YOUR EVERYDAY, UPGRADED</span></span>
        </a>
        <form className="order-3 flex w-full min-w-0 items-center rounded-xl border border-[#dce3f1] bg-[#f4f7fc] p-1 text-[#111b50] lg:order-none lg:w-auto lg:flex-1" onSubmit={e => { e.preventDefault(); browse('All', query) }}>
          <input aria-label="Search products" className="w-full min-w-0 rounded-lg bg-transparent px-4 py-2.5 text-sm outline-none" value={query} onChange={e => setQuery(e.target.value)} placeholder="What will you discover today?" />
          <button aria-label="Search" className="flex h-11 min-w-11 items-center justify-center rounded-lg bg-[#ff9b19]"><Icon name="search" size={20} /></button>
        </form>
        <button onClick={() => setPanel('saved')} className="hidden min-h-11 items-center gap-2 md:flex"><Icon name="heart" /><span className="text-sm font-semibold">Favorites</span></button>
        <button onClick={() => setPanel('account')} className="hidden items-center gap-2 lg:flex"><Icon name="user" /><span className="text-left text-xs">Hello, shopper<span className="block text-sm font-bold">Your account</span></span></button>
        <button onClick={() => setPanel('cart')} aria-label={`Cart, ${count} items, ${money(total)}`} className="relative ml-auto flex min-h-11 items-center gap-3 rounded-xl bg-[#edf2fc] px-4 lg:ml-0"><Icon name="cart" size={25} /><span className="absolute -top-2 left-8 min-w-5 rounded-full bg-[#ff9b19] px-1 text-xs font-bold text-[#111b50]">{count}</span><span className="hidden text-sm font-bold sm:inline">{money(total)}</span></button>
      </div>
      <div className="border-t border-[#e6ebf4] bg-white">
        <div className="mx-auto flex max-w-[1600px] items-center gap-4 overflow-x-auto px-3 sm:gap-6 sm:px-5 lg:px-9">
          <button onClick={() => setPanel('departments')} className="flex min-h-13 shrink-0 items-center gap-3 border-r border-[#dce3f1] pr-6 text-sm font-bold"><Icon name="grid" size={18} /> Explore departments <Icon name="chevron" size={14} /></button>
          <div className="flex shrink-0 items-center gap-6 text-sm">{['Today’s deals', 'Grocery', 'Home & living', 'Tech corner', 'Fashion finds'].map((x, i) => <button key={x} onClick={() => browse(['All', 'Grocery', 'Home', 'Electronics', 'Fashion'][i])} className={`min-h-13 whitespace-nowrap font-semibold hover:underline ${i === 0 ? 'text-[#b94400]' : ''}`}>{x}</button>)}</div>
          <button onClick={() => setPanel('location')} className="ml-auto hidden min-h-13 shrink-0 items-center gap-2 text-sm xl:flex"><Icon name="pin" size={18} /> Deliver to <b>{zip}</b></button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-[1600px] px-4 pb-12 sm:px-7 lg:px-9">
      {apiError && <div role="alert" className="mt-4 flex items-start justify-between gap-4 rounded-xl border border-[#f0c483] bg-[#fff0dc] p-4 text-sm leading-6 text-[#713b00]"><p><b>Backend connection issue:</b> {apiError}</p><button onClick={() => setApiError('')} className="min-h-11 shrink-0 font-bold underline">Dismiss</button></div>}
      {route === '/' ? <>
      <div className="flex items-center justify-between py-5 text-sm"><span className="font-semibold">Welcome to your next great find.</span><span className="hidden text-[#53657d] sm:block">Everyday essentials. Unexpected discoveries.</span></div>
      <section className="grid gap-5 lg:grid-cols-[1.8fr_1fr]" aria-label="Featured collections">
        <div className="relative min-h-[390px] overflow-hidden rounded-3xl bg-[#090f43] sm:min-h-[440px]">
          <Picture src="/images/spring-living.png" alt="Sunlit spring living room with a linen sofa and fresh flowers" className="absolute right-0 h-full w-[55%] object-cover object-[65%_center] opacity-75 sm:w-[65%] sm:opacity-100" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090f43] via-[#090f43]/90 to-[#090f43]/10" />
          <div className="absolute -bottom-28 right-8 h-64 w-64 rounded-full border-[22px] border-[#00b9ed]/40" />
          <div className="relative flex h-full max-w-[470px] flex-col items-start px-5 py-8 text-white sm:px-10 sm:py-12">
            <span className="mb-6 rounded-full border border-[#67ddff]/40 bg-[#00b9ed]/10 px-3 py-1.5 text-xs font-bold tracking-[2px] text-[#83e7ff]">THE EVERYDAY EDIT</span>
            <h1 className="max-w-[300px] text-[38px] font-extrabold leading-[1.05] tracking-[-2px] sm:max-w-none sm:text-[58px]">More discovery.<br /><span className="text-[#ffac38]">Less spending.</span></h1>
            <p className="mt-5 max-w-72 text-base leading-7 text-[#e1e8ff]">Make room for the things you love.<br />Fresh home finds, without the big price tag.</p>
            <button onClick={() => browse('Home')} className="mt-7 flex min-h-12 items-center gap-5 rounded-xl bg-[#ff9b19] px-6 text-sm font-bold text-[#111b50] hover:bg-[#ffb34f]">Discover the collection <Icon name="arrow" size={18} /></button>
            <p className="mt-6 text-sm text-[#d4ddf8]">Thoughtful finds. Starting at <b className="text-white">GH₵8.00.</b></p>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          <article className="relative min-h-[210px] overflow-hidden rounded-3xl bg-[#def7ff]">
            <div className="relative z-10 max-w-[62%] p-6"><p className="text-xs font-bold tracking-[2px] text-[#075874]">PLUG INTO SOMETHING GOOD</p><h2 className="mt-3 text-[27px] font-bold leading-8 tracking-tight">Small price.<br />Big sound.</h2><button className="mt-3 min-h-11 text-sm font-bold underline underline-offset-4" onClick={() => browse('Electronics')}>Explore tech →</button></div>
            <Picture src={photo('photo-1546435770-a3e426bf472b')} alt="Black wireless headphones" className="absolute -right-6 top-0 h-full w-[48%] rotate-[-12deg] object-cover mix-blend-multiply" />
          </article>
          <article className="relative min-h-[210px] overflow-hidden rounded-3xl bg-[#fff0dc]">
            <div className="relative z-10 max-w-[65%] p-6"><p className="text-xs font-bold tracking-[2px] text-[#994000]">FILL YOUR DAY WITH FRESH</p><h2 className="mt-3 text-[27px] font-bold leading-8 tracking-tight">Good things.<br />By the basket.</h2><button className="mt-3 min-h-11 text-sm font-bold underline underline-offset-4" onClick={() => browse('Grocery')}>Explore grocery →</button></div>
            <Picture src={photo('photo-1619566636858-adf3ef46400b')} alt="Fresh colorful fruit" className="absolute -right-5 bottom-0 h-full w-[47%] object-cover mix-blend-multiply" />
          </article>
        </div>
      </section>
      <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dbe4f5] bg-white px-6 py-4">
        <div className="flex items-center gap-4"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff0dc] text-[#994000]"><Icon name="truck" size={26} /></span><p className="text-sm"><b>From our world to your doorstep.</b><span className="ml-2 hidden md:inline">Find your favorites. Choose how they arrive.</span></p></div>
        <button onClick={() => setPanel('location')} className="flex min-h-11 items-center gap-3 text-sm font-bold text-[#143cba]">Choose your delivery <Icon name="arrow" size={18} /></button>
      </section>
      <section className="pt-9">
        <div className="mb-6 flex items-center justify-between"><h2 className="text-[25px] font-bold tracking-tight">A world of possibilities</h2><button onClick={() => setPanel('departments')} className="min-h-11 text-sm font-semibold text-[#143cba]">Explore all →</button></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-10">{categories.map(c => <button key={c.name} onClick={() => browse(c.name)} className="group flex min-w-0 flex-col items-center gap-3 rounded-2xl border border-[#e0e6f0] bg-white p-2 pb-4 hover:border-[#143cba]"><span className="block aspect-square w-full overflow-hidden rounded-xl bg-[#f1f4f7]"><Picture src={photo(c.image, 250)} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" /></span><span className="text-center text-xs font-medium sm:text-sm">{c.name}</span></button>)}</div>
      </section>
      <section ref={resultsRef} className="mt-9 scroll-mt-4 border-t border-[#e6e9ed] pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-[25px] font-bold tracking-tight">{search ? `Results for “${search}”` : category !== 'All' ? `${category} finds for you` : 'Good finds. Better prices.'}</h2><p className="mt-1 text-sm text-[#53657d]">{category === 'All' && !search ? 'The Amerigoshops shortlist — everyday value, handpicked for you.' : `${filtered.length} products in this demo collection`}</p></div><button onClick={() => { setCategory('All'); setSearch(''); setQuery(''); setSort(sort === 'low' ? 'featured' : 'low') }} className="min-h-11 text-sm underline underline-offset-4">{category !== 'All' || search ? 'View all deals' : sort === 'low' ? 'Featured deals' : 'View all deals'}</button></div>
        {(category !== 'All' || search) && <div className="mt-4 flex items-center justify-between"><button onClick={() => browse()} className="min-h-11 rounded-full bg-blue-50 px-4 text-sm">Clear filters ×</button><select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)} className="min-h-11 rounded-lg border border-slate-300 p-2 text-sm"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>}
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:grid-cols-3 lg:grid-cols-6">{filtered.map(p => <article key={p.id} className="min-w-0 rounded-2xl border border-[#e0e6f0] bg-white p-2.5 sm:p-3">
          <div className="relative overflow-hidden rounded-lg bg-[#f6f6f6]"><a href={`#/product/${p.id}`} aria-label={`View ${p.name}`}><Picture src={p.image} alt={p.name} className="aspect-[1.08] w-full object-cover" /></a><button aria-label={`${saved.includes(p.id) ? 'Unsave' : 'Save'} ${p.name}`} aria-pressed={saved.includes(p.id)} onClick={() => toggleFavorite(p.id)} className={`absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm ${saved.includes(p.id) ? 'text-[#143cba]' : ''}`}><Icon name="heart" size={21} /></button></div>
          <div className="relative mt-3 mb-3"><button onClick={() => changeQty(p.id, 1)} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#143cba] px-4 text-sm font-bold text-white hover:bg-[#090f43]"><span className="text-xl font-normal">+</span> {cart[p.id] ? `Add (${cart[p.id]})` : 'Add'}</button></div>
          <span className={`inline-block rounded px-1.5 py-0.5 text-xs font-bold ${p.badge === 'Price drop' ? 'bg-[#fff0ed] text-[#b52b18]' : 'bg-[#e8f2ff] text-[#143cba]'}`}>{p.badge === 'Price drop' ? '↓ ' : ''}{p.badge}</span>
          <p className="mt-2 flex flex-wrap items-baseline gap-2"><strong className="text-lg text-[#143cba]">Now {money(p.price)}</strong><s className="text-sm text-[#5b6573]">{money(p.old)}</s></p>
          <h3 className="mt-1 text-sm leading-[21px]"><a className="inline-block min-h-11 hover:text-[#143cba] hover:underline" href={`#/product/${p.id}`}>{p.name}</a></h3><p className="mt-2 text-sm"><span className="tracking-[-1px]">★★★★★</span><span className="ml-1 text-[#53657d]">{p.rating} ({p.reviews})</span></p><p className="mt-2 text-sm text-[#53657d]">Shipping, arrives in 2 days</p>
        </article>)}</div>
        {!filtered.length && <div className="my-6 rounded-xl bg-blue-50 p-10 text-center"><Icon name="search" size={30} /><h3 className="mt-3 text-xl font-bold">More finds are on the way</h3><p className="mt-2 text-sm">This demo has a small collection. Explore home, electronics, fashion, or toys.</p><button onClick={() => browse()} className="mt-5 min-h-11 rounded-full bg-[#143cba] px-6 text-sm font-bold text-white">Shop all products</button></div>}
      </section>
      <section className="mt-10 grid gap-4 border-t border-[#e6e9ed] pt-8 sm:grid-cols-3">{[{ icon: 'truck' as const, title: 'Your way, every day', desc: 'Shipping, pickup & delivery made easy.' }, { icon: 'bag' as const, title: 'Everyday value, reimagined.', desc: 'Save on the things that matter most.' }, { icon: 'heart' as const, title: 'A little good for everyone', desc: 'Find your next everyday favorite.' }].map(x => <div key={x.title} className="flex items-center gap-4 rounded-xl bg-[#f5f8fb] p-5"><span className="text-[#143cba]"><Icon name={x.icon} size={28} /></span><div><h3 className="text-sm font-bold">{x.title}</h3><p className="mt-1 text-sm text-[#53657d]">{x.desc}</p></div></div>)}</section>
      </> : route === '/checkout' ? <CheckoutPage products={products} cart={cart} changeQty={changeQty} editCart={() => setPanel('cart')} complete={completeCheckout} /> : selectedProduct ? <ProductPage key={selectedProduct.id} product={selectedProduct} products={products} add={(id, qty) => changeQty(id, qty)} saved={saved.includes(selectedProduct.id)} toggleSaved={() => toggleFavorite(selectedProduct.id)} delivery={() => setPanel('location')} /> : <InformationPage key={route} page={route.replace(/^\//, '')} />}
    </main>
    <section className="border-t border-slate-200 bg-white px-6 py-10"><div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3"><div><h2 className="text-lg font-bold">More than a great find.</h2><p className="mt-3 text-sm leading-6 text-[#53657d]">Get to know Amerigoshops and explore our shopping guides.</p><a href="#" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-[#143cba]">Back to shopping →</a></div>{[{ title: 'Here to help', links: pageLinks.slice(1, 5) }, { title: 'About Amerigoshops', links: [pageLinks[0], ...pageLinks.slice(5)] }].map(group => <nav key={group.title} aria-label={group.title}><h2 className="mb-2 font-bold">{group.title}</h2>{group.links.map(([slug, label]) => <a href={`#/${slug}`} key={slug} className="flex min-h-11 items-center text-sm text-[#53657d] hover:text-[#143cba] hover:underline">{label}</a>)}</nav>)}</div></section>
    <footer className="border-t-4 border-[#ff9b19] bg-[#090f43] px-6 py-9 text-center text-sm text-white"><p className="text-2xl font-extrabold">Amerigo<span className="text-[#ffac38]">shops</span></p><p className="mt-2 font-semibold text-[#83e7ff]">Shop with Ease, Save More.</p><p className="mt-4 text-[#d4ddf8]">Your everyday essentials, with a world of possibility.</p><p className="mt-5 text-sm text-[#d4ddf8]">Amerigoshops storefront demo. No real purchases. Cart and favorites last for this browser session.</p></footer>
    {notice && <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#172b4d] px-6 py-3 text-sm text-white shadow-xl">{notice}</div>}
    {panel && <div className="fixed inset-0 z-40 flex justify-end bg-[#071e3b]/45" onMouseDown={e => { if (e.target === e.currentTarget) setPanel(null) }}><div ref={modalRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="panel-title" className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between"><h2 id="panel-title" className="text-2xl font-bold">{{ cart: `Your cart (${count})`, account: 'Welcome, shopper', location: 'How do you want your items?', departments: 'Shop departments', saved: 'Your saved items' }[panel]}</h2><button aria-label="Close dialog" onClick={() => setPanel(null)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100"><Icon name="close" /></button></div>
      {panel === 'cart' && <>{count === 0 ? <div className="py-14 text-center"><p className="text-xl font-bold">Your cart is ready for a fresh start.</p><p className="mt-3 text-sm text-slate-600">Add a few everyday favorites to get going.</p><button onClick={() => { setPanel(null); browse() }} className="mt-6 min-h-11 rounded-full bg-[#143cba] px-6 font-bold text-white">Start shopping</button></div> : <><p className="mb-5 rounded-lg bg-blue-50 p-3 text-sm">{total >= 35 ? 'Your cart qualifies for free shipping.' : `You’re ${money(35 - total)} away from free shipping.`}</p>{products.filter(p => cart[p.id]).map(p => <div key={p.id} className="flex gap-4 border-b border-slate-200 py-5"><Picture src={p.image} alt={p.name} className="h-20 w-20 rounded-lg object-cover" /><div className="flex-1"><p className="text-sm">{p.name}</p><b className="mt-1 block">{money(p.price * cart[p.id])}</b><div className="mt-3 flex w-fit items-center rounded-full border border-slate-300"><button aria-label={`Remove one ${p.name}`} onClick={() => changeQty(p.id, -1)} className="h-11 w-11">−</button><span className="px-2">{cart[p.id]}</span><button aria-label={`Add one ${p.name}`} onClick={() => changeQty(p.id, 1)} className="h-11 w-11">+</button></div></div></div>)}<div className="mt-auto pt-8"><div className="flex justify-between text-lg font-bold"><span>Subtotal</span><span>{money(total)}</span></div><p className="my-3 text-sm text-slate-600">Demo only. Sample shipping and tax are shown at checkout.</p><button onClick={() => { setPanel(null); window.location.hash = '/checkout' }} className="min-h-12 w-full rounded-full bg-[#143cba] font-bold text-white">Continue to demo checkout</button></div></>}</>}
      {panel === 'departments' && <div className="grid grid-cols-2 gap-3">{[{ name: 'All', image: categories[0].image }, ...categories].map(c => <button key={c.name} onClick={() => browse(c.name)} className="min-h-14 rounded-lg bg-blue-50 p-3 text-left text-sm font-bold hover:bg-blue-100">{c.name === 'All' ? 'All departments' : c.name}</button>)}</div>}
      {panel === 'saved' && <>{!saved.length ? <p className="rounded-xl bg-blue-50 p-6 text-sm leading-6">Keep your favorites close. Tap the heart on any product to save it here for this browser session.</p> : products.filter(p => saved.includes(p.id)).map(p => <div key={p.id} className="flex gap-4 border-b border-slate-200 py-4"><Picture src={p.image} alt={p.name} className="h-20 w-20 rounded object-cover" /><div><p className="text-sm">{p.name}</p><b>{money(p.price)}</b><button onClick={() => changeQty(p.id, 1)} className="mt-2 block min-h-11 rounded-full bg-[#143cba] px-5 text-sm font-bold text-white">Add to cart</button></div></div>)}</>}
      {panel === 'location' && <form onSubmit={e => { e.preventDefault(); void saveDeliveryPreference() }}><p className="mb-5 text-sm text-slate-600">Set your shopping preference for this browser session. Availability and delivery are simulated.</p><div className="mb-6 grid grid-cols-3 gap-2">{['Shipping', 'Pickup', 'Delivery'].map(x => <button type="button" aria-pressed={method === x} key={x} onClick={() => setMethod(x)} className={`min-h-16 rounded-lg border text-sm font-bold ${method === x ? 'border-[#143cba] bg-blue-50 text-[#143cba]' : 'border-slate-300'}`}>{x}</button>)}</div><label className="text-sm font-bold" htmlFor="zip">ZIP code</label><input id="zip" required pattern="[0-9]{5}" maxLength={5} inputMode="numeric" value={zip} onChange={e => setZip(e.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-slate-400 px-3" /><button className="mt-5 min-h-12 w-full rounded-full bg-[#143cba] font-bold text-white">Save preference</button></form>}
      {panel === 'account' && <div><div className="rounded-xl bg-blue-50 p-6"><h3 className="text-xl font-bold">A little more ease.</h3><p className="mt-3 text-sm leading-6">Discover delivery, member savings, and everyday shopping inspiration.</p></div><p className="mt-6 text-sm leading-6 text-slate-600">You’re browsing a shopping demo. Accounts, memberships, and purchases aren’t available. Your cart and favorites stay with you during this browser session.</p><button onClick={() => setPanel(null)} className="mt-6 min-h-12 w-full rounded-full bg-[#143cba] font-bold text-white">Keep exploring</button></div>}
    </div></div>}
  </div>
}
