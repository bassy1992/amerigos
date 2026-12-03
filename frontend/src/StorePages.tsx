import { useState } from 'react'

export const pageLinks = [
  ['about', 'Our story'], ['contact', 'Contact & support'], ['faq', 'FAQs'],
  ['shipping', 'Shipping & delivery'], ['returns', 'Returns & refunds'],
  ['privacy', 'Privacy'], ['terms', 'Terms of use'],
]
const content: Record<string, { title: string; intro: string; sections: [string, string][] }> = {
  about: { title: 'Everyday shopping. A world of possibility.', intro: 'Meet Amerigoshops — a fresh perspective on finding more of what you love, for less.', sections: [
    ['Made for your everyday', 'From a more comfortable home to your next favorite tech find, our concept brings everyday categories together in one easy-to-explore place.'],
    ['Our point of view', 'Shopping should feel simple, useful, and full of possibility. Clear prices, easy browsing, and thoughtful discoveries are at the heart of this storefront.'],
    ['Where we are today', 'This is a demonstration of the Amerigoshops shopping experience, not a live retail business. Products, availability, reviews, and prices are illustrative. No purchases can be made.'],
  ] },
  contact: { title: 'A little help, right this way.', intro: 'Find the right starting point for your shopping questions.', sections: [
    ['Shopping questions', 'Explore our FAQs for help with the demo cart, saved favorites, and product browsing.'],
    ['Delivery or returns?', 'Visit Shipping & delivery or Returns & refunds to understand the proposed experience. Delivery estimates and return policies are examples only.'],
    ['Customer support availability', 'Live chat, email support, and enquiry submissions are not connected in this demo. Please do not enter personal or payment information.'],
  ] },
  shipping: { title: 'From our world to your doorstep.', intro: 'Explore the delivery experience for a locally recorded demo order.', sections: [
    ['Shipping', 'The demo displays a sample two-day shipping estimate. Actual delivery times, supported locations, carriers, and fees have not been configured.'],
    ['Pickup & local delivery', 'Choose a shopping preference using the delivery selector. This updates your session preference only; no inventory is reserved and no delivery is scheduled.'],
    ['Shipping fees', 'The cart previews a GH₵35.00 free-shipping threshold. This is illustrative, not an active offer. Checkout previews sample shipping charges and a fixed illustrative tax rate; these are not real fees.'],
    ['Tracking a shipment', 'Demo orders are recorded for admin review, but no real shipment or tracking number is created. A live fulfillment service is not connected.'],
  ] },
  returns: { title: 'More confidence. Less guesswork.', intro: 'A clear look at how returns would fit into the shopping experience.', sections: [
    ['Demo return policy', 'No products are sold or shipped through this demo, so returns, exchanges, and refunds cannot be requested here.'],
    ['Before a live launch', 'Return windows, eligible items, product-condition requirements, exceptions, and return shipping costs must be confirmed by the store operator.'],
    ['Refunds', 'No payment is collected. There are no charges to refund, and no bank or card details should be supplied.'],
  ] },
  privacy: { title: 'Your privacy, explained.', intro: 'A plain-language overview of this demonstration website — not a finalized legal policy.', sections: [
    ['Your shopping session', 'Cart items, favorites, and delivery preferences are stored as demo data on the server and tied to a temporary browser session. They expire when that browser session ends. No account is created.'],
    ['External resources', 'Product photos load from Unsplash and fonts load from Google Fonts. Those requests may share standard connection details, such as your IP address, with those providers.'],
    ['Personal information', 'When you place a demo order, the contact and address details you submit and the item/price snapshot are saved in the backend database and visible to store admins. These order records do not expire with your browser session and must be removed by an administrator. No payment details are requested or processed. Use sample details only; do not enter real personal information.'],
    ['Before production', 'The store operator must publish a complete privacy policy covering actual data practices, retention, cookies, user rights, and contact information before accepting customers.'],
  ] },
  terms: { title: 'A few things to know.', intro: 'Demo terms for exploring the Amerigoshops concept.', sections: [
    ['Demonstration use only', 'This website is a storefront prototype. It does not offer products for sale, create real purchase agreements, or accept payments. Demo orders can be recorded in the backend for admin review, but they are not fulfilled.'],
    ['Product information', 'Descriptions, images, ratings, prices, and availability are sample content. Illustrative photography may not depict the named product exactly. Do not rely on this information for a purchase.'],
    ['No live services', 'Cart actions, delivery preferences, and saved items simulate a shopping journey. Demo orders are saved for admin review but do not reserve stock, create accounts, schedule delivery, or process payment.'],
    ['Before production', 'Final commercial terms, business details, governing law, customer rights, and policies require review by the store operator before launch.'],
  ] },
}
const faqs = [
  ['Can I place a real order?', 'No real purchase is available. You can submit a demo order, which is saved for admin review, but it is not fulfilled and no payment is processed.'],
  ['How do I save a product?', 'Tap the heart on a product card or detail page. Open Favorites to find it again during this browser session, including after a page reload.'],
  ['Will my cart stay after I refresh?', 'Yes. Cart items, favorites, and delivery preferences are tied to your temporary browser session. They persist after a reload and expire when the browser session ends.'],
  ['How do I change my delivery preference?', 'Use the delivery selector on the homepage or product detail page. Choose Shipping, Pickup, or Delivery and enter a five-digit ZIP code. Availability is simulated.'],
  ['Are product images and reviews real?', 'Images are illustrative stock photography, and displayed ratings and review counts are sample data. Product specifications are not verified retail listings.'],
  ['Can I return an item or track an order?', 'Demo orders are not fulfilled, so there are no real items to return or shipments to track.'],
]
export function InformationPage({ page }: { page: string }) {
  const [filter, setFilter] = useState('')
  const isFaq = page === 'faq'
  const data = content[page]
  if (!data && !isFaq) return <div className="py-16 text-center sm:py-24"><h1 className="text-3xl font-bold sm:text-4xl">This page wandered off.</h1><a className="mt-6 inline-flex min-h-11 items-center text-[#143cba] underline" href="#">Return to the store</a></div>
  return <div className="mx-auto max-w-6xl px-0 py-6 sm:py-8">
    <nav aria-label="Breadcrumb" className="mb-7 flex gap-3 text-sm text-[#53657d]"><a href="#" className="underline">Home</a><span>/</span><span>{isFaq ? 'FAQs' : pageLinks.find(x => x[0] === page)?.[1]}</span></nav>
    <div className="rounded-2xl bg-[#090f43] px-5 py-9 text-white sm:rounded-3xl sm:px-12 sm:py-12"><p className="mb-4 text-xs font-bold tracking-[2px] text-[#83e7ff] sm:text-sm">THE AMERIGOSHOPS GUIDE</p><h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{isFaq ? 'Good questions. Clear answers.' : data.title}</h1><p className="mt-5 max-w-2xl text-sm leading-7 text-[#d4ddf8] sm:text-base">{isFaq ? 'Everything you need to know about exploring the storefront.' : data.intro}</p></div>
    <div className="mt-8 grid items-start gap-7 md:grid-cols-[220px_1fr]">
      <nav aria-label="Information pages" className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 md:flex-wrap md:overflow-visible md:flex-col md:p-3">{pageLinks.map(([slug, label]) => <a key={slug} href={`#/${slug}`} aria-current={page === slug ? 'page' : undefined} className={`flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm md:w-full ${page === slug ? 'bg-blue-50 font-bold text-[#143cba]' : 'hover:bg-slate-50'}`}>{label}</a>)}</nav>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-9">{isFaq ? <>
        <label htmlFor="faq-search" className="text-sm font-bold">Search frequently asked questions</label><input id="faq-search" value={filter} onChange={e => setFilter(e.target.value)} placeholder="Try “delivery” or “cart”" className="mb-5 mt-3 min-h-12 w-full rounded-xl border border-slate-300 px-4 text-sm" />
        {faqs.filter(x => x.join(' ').toLowerCase().includes(filter.toLowerCase())).map(([q, a]) => <details key={q} className="border-b border-slate-200 py-2"><summary className="flex min-h-12 cursor-pointer items-center justify-between gap-5 text-base font-bold">{q}<span aria-hidden="true">+</span></summary><p className="pb-5 text-sm leading-7 text-[#53657d]">{a}</p></details>)}
        {!faqs.some(x => x.join(' ').toLowerCase().includes(filter.toLowerCase())) && <p className="py-8 text-sm">No matching questions. Try a different search.</p>}
      </> : data.sections.map(([title, text]) => <section key={title} className="mb-7 last:mb-0"><h2 className="text-xl font-bold">{title}</h2><p className="mt-3 text-base leading-7 text-[#53657d]">{text}</p></section>)}
      {page === 'contact' && <div className="mt-7 flex flex-wrap gap-3">{[['faq', 'Browse FAQs'], ['shipping', 'Delivery guide'], ['returns', 'Returns guide']].map(([slug, label]) => <a href={`#/${slug}`} key={slug} className="inline-flex min-h-11 items-center rounded-xl bg-[#143cba] px-5 text-sm font-bold text-white">{label}</a>)}</div>}</div>
    </div>
  </div>
}

type Product = { id: number; name: string; price: number; old: number; category: string; image: string; badge: string; rating: string; reviews: string; description: string }
const descriptions: Record<number, string> = {
  1: 'Bring a little ease to your kitchen routine with a 6-quart air fryer concept featuring touchscreen controls and a soft sage finish.',
  2: 'Make room for your favorite playlists with wireless on-ear listening and an understated black design.',
  3: 'A colorful starting point for open-ended creativity. Explore a 484-piece building set designed to inspire imaginative projects.',
  4: 'An easygoing cotton crewneck with a relaxed silhouette. A simple starting point for your everyday wardrobe.',
  5: 'Add a warm finishing touch to your favorite corner with a textured ceramic lamp in a versatile white finish.',
  6: 'Take your playlist along with a portable Bluetooth speaker concept in a vibrant blue finish.',
}
export function ProductPage({ product: p, products, add, saved, toggleSaved, delivery }: { product: Product; products: Product[]; add: (id: number, qty: number) => void; saved: boolean; toggleSaved: () => void; delivery: () => void }) {
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('Overview')
  const [zoom, setZoom] = useState(false)
  const [failed, setFailed] = useState(false)
  const estimate = new Date(); estimate.setDate(estimate.getDate() + 2)
  const productDescription = p.description || descriptions[p.id] || 'Explore this illustrative sample product from the Amerigoshops demo.'
  return <div className="py-7">
    <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap gap-3 text-sm text-[#53657d]"><a href="#" className="underline">Home</a><span>/</span><span>{p.category}</span><span>/</span><span>Product details</span></nav>
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:rounded-3xl sm:p-5"><button onClick={() => setZoom(z => !z)} aria-pressed={zoom} aria-label={zoom ? 'Show full product image' : 'Enlarge product image'} className="block aspect-square w-full overflow-hidden rounded-xl bg-slate-100 sm:rounded-2xl">{failed ? <span className="text-sm">Product image unavailable</span> : <img src={p.image} onError={() => setFailed(true)} alt={p.name} className={`h-full w-full object-cover transition-transform ${zoom ? 'scale-150' : ''}`} />}</button><p className="mt-4 text-center text-xs text-[#53657d] sm:text-sm">Click image to {zoom ? 'zoom out' : 'zoom in'} · Illustrative photography</p></div>
      <div className="py-1 sm:py-2"><span className="rounded-full bg-[#fff0dc] px-3 py-1.5 text-xs font-bold text-[#994000]">{p.badge}</span><h1 className="mt-5 text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{p.name}</h1>
        <p className="mt-4 text-sm"><span className="text-[#994000]">★★★★★</span> {p.rating} · {p.reviews} sample ratings</p>
        <div className="mt-6 flex flex-wrap items-center gap-3"><strong className="text-4xl text-[#143cba]">{money(p.price)}</strong><s className="text-lg text-[#53657d]">{money(p.old)}</s><span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-[#143cba]">Save {money(p.old - p.price)}</span></div>
        <p className="mt-5 text-base leading-7 text-[#53657d]">{productDescription}</p>
        <div className="mt-6 rounded-2xl border border-[#dce3f1] bg-white p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-bold">Your delivery, your way</h2><button onClick={delivery} className="min-h-11 text-sm font-semibold text-[#143cba] underline">Change</button></div><p className="mt-1 text-sm">Sample arrival: {estimate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p><p className="mt-2 text-sm text-[#53657d]">Demo availability · Shipping, pickup & delivery options</p></div>
        <div className="mt-6 grid grid-cols-[auto_1fr] gap-3 sm:flex sm:flex-wrap"><label className="flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm">Qty<select aria-label="Quantity" value={qty} onChange={e => setQty(Number(e.target.value))} className="min-h-11 min-w-12">{Array.from({ length: 10 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select></label><button onClick={() => add(p.id, qty)} className="min-h-12 rounded-xl bg-[#ff9b19] px-3 font-bold text-[#111b50] hover:bg-[#ffb34f] sm:flex-1 sm:px-6">Add to cart · {money(p.price * qty)}</button><button aria-pressed={saved} onClick={toggleSaved} className="col-span-2 min-h-12 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold sm:col-span-1">{saved ? '♥ Saved' : '♡ Save'}</button></div>
        <p className="mt-4 text-sm leading-6 text-[#53657d]">Demo product. Specifications and availability are not verified. No payment will be taken.</p>
      </div>
    </div>
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-4 sm:p-8"><div role="tablist" aria-label="Product information" className="flex gap-1 overflow-x-auto border-b border-slate-200 sm:gap-3">{['Overview', 'Details', 'Reviews'].map(t => <button key={t} id={`tab-${t}`} role="tab" aria-selected={tab === t} aria-controls="product-tabpanel" tabIndex={tab === t ? 0 : -1} onKeyDown={e => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) { e.preventDefault(); const tabs = ['Overview', 'Details', 'Reviews']; const i = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : (tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : 2)) % 3; setTab(tabs[i]); document.getElementById(`tab-${tabs[i]}`)?.focus() } }} onClick={() => setTab(t)} className={`min-h-12 shrink-0 border-b-2 px-2 text-sm font-bold sm:px-3 ${tab === t ? 'border-[#143cba] text-[#143cba]' : 'border-transparent text-[#53657d]'}`}>{t}</button>)}</div>
      <div role="tabpanel" id="product-tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="py-6">{tab === 'Overview' ? <><h2 className="text-xl font-bold">An everyday find worth discovering.</h2><p className="mt-3 max-w-3xl text-base leading-7 text-[#53657d]">{productDescription} Browse the collection for more ideas for your everyday.</p><a href="#/returns" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-[#143cba] underline">Read our returns guide</a></> : tab === 'Details' ? <dl className="max-w-2xl">{[['Category', p.category], ['Demo SKU', `AMG-${String(p.id).padStart(4, '0')}`], ['Listing type', 'Illustrative sample product'], ['Product information', p.name]].map(([k, v]) => <div key={k} className="grid grid-cols-2 gap-5 border-b border-slate-100 py-3 text-sm"><dt className="font-bold">{k}</dt><dd className="text-[#53657d]">{v}</dd></div>)}</dl> : <><h2 className="text-xl font-bold">{p.rating} out of 5</h2><p className="mt-3 text-sm leading-7 text-[#53657d]">The {p.reviews} ratings shown are sample data for this demo, not verified customer reviews. Review submissions are not enabled.</p></>}</div>
    </section>
    <section className="mt-10"><h2 className="mb-5 text-2xl font-bold">Keep discovering</h2><div className="grid gap-4 sm:grid-cols-3">{products.filter(x => x.id !== p.id).slice(0, 3).map(x => <a key={x.id} href={`#/product/${x.id}`} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#143cba]"><img src={x.image} alt="" onError={e => { e.currentTarget.style.display = 'none' }} className="h-24 w-24 rounded-lg object-cover" /><div><h3 className="text-sm font-semibold">{x.name}</h3><p className="mt-3 font-bold text-[#143cba]">{money(x.price)}</p></div></a>)}</div></section>
  </div>
}
const money = (value: number) => `GH₵${value.toFixed(2)}`
