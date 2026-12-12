import { useEffect, useRef, useState } from 'react'
import type { CheckoutCustomer } from './api'

type Item = { id: number; name: string; image: string; price: number; old: number }
type OrderReceipt = { count: number; total: number; orderNumber: string }
const sampleCustomer: CheckoutCustomer = {
  first: 'Alex',
  last: 'Shopper',
  email: 'alex@example.com',
  phone: '+1 202 555 0143',
}
const emptyCustomer: CheckoutCustomer = { first: '', last: '', email: '', phone: '' }
const money = (n: number) => `GH₵${n.toFixed(2)}`

function ItemImage({ item }: { item: Item }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <div className="flex h-16 w-16 shrink-0 items-center rounded-lg bg-slate-100 p-2 text-xs">No image</div>
    : <img src={item.image} alt="" onError={() => setFailed(true)} className="h-16 w-16 shrink-0 rounded-lg object-cover" />
}

export default function CheckoutPage({
  products,
  cart,
  changeQty,
  editCart,
  complete,
}: {
  products: Item[]
  cart: Record<number, number>
  changeQty: (id: number, delta: number) => void
  editCart: () => void
  complete: (customer: CheckoutCustomer) => Promise<OrderReceipt>
}) {
  const [step, setStep] = useState(0)
  const [customer, setCustomer] = useState(emptyCustomer)
  const [accepted, setAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (step > 0) {
      titleRef.current?.focus()
      window.scrollTo(0, 0)
    }
  }, [step])

  const items = products.filter(product => cart[product.id] > 0)
  const count = items.reduce((sum, product) => sum + cart[product.id], 0)
  const subtotal = items.reduce((sum, product) => sum + product.price * cart[product.id], 0)
  const savings = items.reduce((sum, product) => sum + (product.old - product.price) * cart[product.id], 0)
  const tax = Math.round(subtotal * 0.0825 * 100) / 100
  const total = Math.round((subtotal + tax) * 100) / 100

  if (receipt) {
    return <div className="mx-auto max-w-2xl px-1 py-10 text-center sm:py-16">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#def7ff] text-4xl text-[#143cba]" aria-hidden="true">✓</div>
      <h1 ref={titleRef} tabIndex={-1} className="mt-6 text-3xl font-extrabold sm:text-4xl">Demo order recorded</h1>
      <p className="mt-4 text-base leading-7 text-[#53657d]">Order <b>{receipt.orderNumber}</b> was saved for {receipt.count} item{receipt.count !== 1 ? 's' : ''}, with a demo total of <b>{money(receipt.total)}</b>.</p>
      <div role="status" className="mt-7 rounded-2xl border border-[#f0c483] bg-[#fff0dc] p-5 text-sm leading-7 sm:p-6"><b>Your demo order is available in the Amerigoshops admin. No payment was taken.</b><br />The contact details you provided are saved for admin review.</div>
      <a href="#" className="mt-7 inline-flex min-h-12 items-center rounded-xl bg-[#143cba] px-7 font-bold text-white">Keep discovering →</a>
    </div>
  }

  if (!count) {
    return <div className="mx-auto max-w-xl py-20 text-center"><h1 className="text-4xl font-bold">Your next find is waiting.</h1><p className="mt-5 text-base text-[#53657d]">Add something to your cart before starting checkout.</p><a href="#" className="mt-7 inline-flex min-h-12 items-center rounded-xl bg-[#143cba] px-7 font-bold text-white">Explore the store →</a></div>
  }

  return <div className="mx-auto max-w-6xl py-8">
    <a href="#" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#143cba]">← Continue shopping</a>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold tracking-[2px] text-[#143cba] sm:text-sm">A FEW SIMPLE STEPS</p><h1 ref={titleRef} tabIndex={-1} className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Checkout</h1></div><span className="rounded-full bg-[#def7ff] px-3 py-2 text-xs font-bold text-[#075874] sm:px-4 sm:text-sm">Demo mode · No real payments</span></div>
    <ol aria-label="Checkout progress" className="my-8 grid grid-cols-3 gap-2">{['Your details', 'Payment', 'Review'].map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined} className={`flex items-center gap-2 border-b-2 pb-4 text-sm font-bold ${index <= step ? 'border-[#143cba] text-[#143cba]' : 'border-slate-300 text-[#53657d]'}`}><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${index <= step ? 'bg-[#143cba] text-white' : 'bg-slate-200'}`}>{index < step ? '✓' : index + 1}</span>{label}</li>)}</ol>
    <div className="grid items-start gap-7 lg:grid-cols-[1.5fr_1fr]">
      <div>
        <div className="mb-5 rounded-xl border border-[#f0c483] bg-[#fff0dc] p-4 text-sm leading-6"><b>Demo checkout:</b> Completed demo orders and the contact details you enter are saved in the local backend and visible to admins. Do not enter real personal or payment information.</div>
        {step === 0 && <form onSubmit={event => { event.preventDefault(); setStep(1) }} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">1. Your contact details</h2><button type="button" onClick={() => setCustomer(sampleCustomer)} className="min-h-11 rounded-lg bg-blue-50 px-4 text-sm font-bold text-[#143cba]">Use sample details</button></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">{([
            ['first', 'First name', 'text'],
            ['last', 'Last name', 'text'],
            ['email', 'Email address', 'email'],
            ['phone', 'Phone number', 'tel'],
          ] as const).map(([key, label, type]) => <label key={key} className={`text-sm font-semibold ${key === 'email' || key === 'phone' ? 'sm:col-span-2' : ''}`}>{label}<input name={key} type={type} autoComplete={key === 'phone' ? 'tel' : 'off'} required value={customer[key]} maxLength={key === 'email' ? 254 : key === 'phone' ? 30 : 80} pattern={key === 'phone' ? '\\+?[0-9 ().-]{7,30}' : undefined} title={key === 'phone' ? 'Enter 7–15 digits, optionally using +, spaces, parentheses, periods, or hyphens.' : undefined} onChange={event => setCustomer(value => ({ ...value, [key]: event.target.value }))} className="mt-2 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal" /></label>)}</div>
          <button className="mt-7 min-h-12 w-full rounded-xl bg-[#143cba] font-bold text-white">Continue to payment →</button>
        </form>}
        {step === 1 && <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-bold">2. Payment preview</h2><p className="mt-3 text-sm leading-7 text-[#53657d]">No payment provider is connected. Use the simulated payment method to explore the review step.</p><div className="mt-6 rounded-2xl bg-gradient-to-br from-[#143cba] to-[#090f43] p-7 text-white"><div className="flex justify-between gap-3"><b>Amerigoshops</b><span className="rounded bg-white px-2 py-1 text-xs font-bold text-[#143cba]">DEMO</span></div><p className="mt-10 text-xl tracking-[4px]">•••• •••• •••• 4242</p><p className="mt-4 text-sm text-[#d4ddf8]">Simulated card · No card details required</p></div><p className="mt-5 rounded-xl bg-blue-50 p-4 text-sm leading-6">This card is visual sample data only. No authorization, charge, or payment request will be made.</p><button onClick={() => setStep(2)} className="mt-6 min-h-12 w-full rounded-xl bg-[#143cba] font-bold text-white">Review demo checkout →</button><button onClick={() => setStep(0)} className="mt-2 min-h-11 w-full text-sm font-bold text-[#143cba]">← Back to your details</button></section>}
        {step === 2 && <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-bold">3. One last look</h2><div className="mt-6 border-b border-slate-200 pb-5"><div className="flex items-center justify-between"><h3 className="font-bold">Contact details</h3><button onClick={() => setStep(0)} className="min-h-11 text-sm font-bold text-[#143cba] underline">Edit</button></div><p className="text-sm leading-7 text-[#53657d]">{customer.first} {customer.last}<br />{customer.email}<br />{customer.phone}</p></div><div className="flex items-center justify-between py-5"><div><h3 className="font-bold">Payment</h3><p className="mt-2 text-sm text-[#53657d]">Simulated card ending in 4242</p></div><button onClick={() => setStep(1)} className="min-h-11 text-sm font-bold text-[#143cba] underline">Edit</button></div>
          <form onSubmit={async event => {
            event.preventDefault()
            if (!accepted || submitting) return
            setSubmitting(true)
            setSubmitError('')
            try {
              const result = await complete(customer)
              setReceipt(result)
              setCustomer(emptyCustomer)
              setStep(3)
            } catch (error) {
              setSubmitError(error instanceof Error ? error.message : String(error))
            } finally {
              setSubmitting(false)
            }
          }}><label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm leading-6"><input type="checkbox" required checked={accepted} onChange={event => setAccepted(event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#143cba]" /><span>I understand this is a demo order. My contact details will be saved for admin review. No payment will be taken.</span></label>{submitError && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{submitError}</p>}<p className="mt-4 text-sm leading-6 text-[#53657d]">See our <a href="#/terms" className="inline-flex min-h-11 items-center text-[#143cba] underline">terms</a> and <a href="#/privacy" className="inline-flex min-h-11 items-center text-[#143cba] underline">privacy guide</a>.</p><button disabled={submitting} className="mt-3 min-h-12 w-full rounded-xl bg-[#ff9b19] font-bold text-[#111b50] disabled:opacity-60">{submitting ? 'Saving demo order…' : 'Place demo order'}</button></form></section>}
      </div>
      <aside aria-label="Order summary" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 lg:sticky lg:top-5"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">Your bag <span className="text-base font-normal text-[#53657d]">({count})</span></h2><button onClick={editCart} className="min-h-11 text-sm font-bold text-[#143cba] underline">Edit cart</button></div>
        {items.map(product => <div key={product.id} className="flex gap-3 border-b border-slate-100 py-5"><ItemImage item={product} /><div className="min-w-0 flex-1"><a href={`#/product/${product.id}`} className="text-sm font-semibold leading-6 hover:underline">{product.name}</a><div className="mt-2 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center rounded-lg border border-slate-200"><button aria-label={`Remove one ${product.name}`} onClick={() => changeQty(product.id, -1)} className="h-11 w-11">−</button><span className="px-1 text-sm">{cart[product.id]}</span><button aria-label={`Add one ${product.name}`} onClick={() => changeQty(product.id, 1)} className="h-11 w-11">+</button></div><b className="text-sm">{money(product.price * cart[product.id])}</b></div></div></div>)}
        <dl aria-live="polite" className="mt-5 space-y-4 text-sm"><div className="flex justify-between gap-3"><dt className="text-[#53657d]">Subtotal</dt><dd className="font-semibold">{money(subtotal)}</dd></div><div className="flex justify-between gap-3"><dt className="text-[#53657d]">Sample tax (8.25%)</dt><dd className="font-semibold">{money(tax)}</dd></div><div className="flex justify-between border-t border-slate-200 pt-5 text-xl font-bold"><dt>Demo total</dt><dd>{money(total)}</dd></div></dl><p className="mt-5 rounded-xl bg-[#def7ff] px-4 py-3 text-sm font-semibold text-[#075874]">You’re saving {money(savings)} on these finds.</p><p className="mt-4 text-sm leading-6 text-[#53657d]">Tax uses a fixed illustrative rate. Order details are saved for admin review. No payment is taken.</p>
      </aside>
    </div>
  </div>
}
