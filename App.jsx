import { useState, useRef, useCallback, useEffect } from 'react'
import html2canvas from 'html2canvas'

// ─── Constants ────────────────────────────────────────────────────────────────
const SHIPPING = {
  '0-500':    { label: '0–500g',    fee: 50  },
  '500-1000': { label: '500g–1kg',  fee: 70  },
  '1000-1500':{ label: '1–1.5kg',  fee: 100 },
  '1500-2000':{ label: '1.5–2kg',  fee: 140 },
  '2000-3000':{ label: '2–3kg',    fee: 200 },
}

const GST_OPTIONS    = [0, 5, 12, 18]
const RETURN_OPTIONS = [5, 10, 15, 20]

const MARKETPLACES = {
  Meesho:   { color: '#f43397', fee: 0.00, icon: '🛍️' },
  Amazon:   { color: '#ff9900', fee: 0.05, icon: '📦' },
  Flipkart: { color: '#2874f0', fee: 0.03, icon: '🛒' },
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionTitle({ children, icon }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-base">{icon}</span>
      <span
        style={{ fontFamily: "'DM Mono', monospace" }}
        className="text-xs font-bold tracking-[2px] uppercase"
        style={{ color: '#f5c518', fontFamily: "'DM Mono', monospace", letterSpacing: '2px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}
      >
        {children}
      </span>
    </div>
  )
}

function NumInput({ label, value, onChange, hint }) {
  return (
    <div className="mb-4">
      <label style={{ display:'block', fontSize:'12px', fontWeight:600, color:'#888', marginBottom:'6px', letterSpacing:'0.5px' }}>
        {label}
      </label>
      {hint && <span style={{ display:'block', fontSize:'10px', color:'#555', marginBottom:'4px', fontFamily:"'DM Mono',monospace" }}>{hint}</span>}
      <div
        className="input-focus"
        style={{
          display:'flex', alignItems:'center',
          background:'#1c1c1c', border:'1px solid #2a2a2a', borderRadius:'10px',
          overflow:'hidden', transition:'border-color 0.2s, box-shadow 0.2s'
        }}
      >
        <span style={{
          padding:'0 12px', color:'#f5c518', fontWeight:700, fontSize:'18px',
          background:'rgba(245,197,24,0.08)', borderRight:'1px solid #2a2a2a',
          height:'46px', display:'flex', alignItems:'center', flexShrink:0
        }}>₹</span>
        <input
          type="number"
          min="0"
          value={value}
          onChange={e => onChange(Math.max(0, Number(e.target.value)))}
          style={{
            flex:1, background:'transparent', border:'none', outline:'none',
            color:'#f0f0f0', fontFamily:"'DM Mono',monospace", fontSize:'17px',
            fontWeight:500, padding:'0 14px', height:'46px', width:'100%'
          }}
        />
      </div>
    </div>
  )
}

function PillRow({ label, options, value, onChange, format }) {
  return (
    <div className="mb-4">
      <label style={{ display:'block', fontSize:'12px', fontWeight:600, color:'#888', marginBottom:'8px', letterSpacing:'0.5px' }}>
        {label}
      </label>
      <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={value === opt ? 'pill-active' : ''}
            style={{
              padding:'8px 16px', borderRadius:'8px',
              border: value === opt ? '1px solid #f5c518' : '1px solid #2a2a2a',
              background: value === opt ? '#f5c518' : '#1c1c1c',
              color: value === opt ? '#000' : '#888',
              fontFamily:"'DM Mono',monospace", fontSize:'13px',
              cursor:'pointer', transition:'all 0.18s', fontWeight: value === opt ? 700 : 400
            }}
          >
            {format ? format(opt) : opt}
          </button>
        ))}
      </div>
    </div>
  )
}

function WeightSelect({ value, onChange }) {
  return (
    <div className="mb-4">
      <label style={{ display:'block', fontSize:'12px', fontWeight:600, color:'#888', marginBottom:'8px', letterSpacing:'0.5px' }}>
        Parcel Weight
      </label>
      <div
        className="input-focus"
        style={{ position:'relative', background:'#1c1c1c', border:'1px solid #2a2a2a', borderRadius:'10px', transition:'border-color 0.2s, box-shadow 0.2s' }}
      >
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{
            width:'100%', background:'transparent', border:'none', outline:'none',
            color:'#f0f0f0', fontFamily:"'DM Mono',monospace", fontSize:'13px',
            padding:'13px 40px 13px 14px', appearance:'none', cursor:'pointer'
          }}
        >
          {Object.entries(SHIPPING).map(([key, { label, fee }]) => (
            <option key={key} value={key} style={{ background:'#1c1c1c' }}>
              {label}  —  ₹{fee} shipping
            </option>
          ))}
        </select>
        <span style={{
          position:'absolute', right:'14px', top:'50%', transform:'translateY(-50%)',
          color:'#f5c518', pointerEvents:'none', fontSize:'16px'
        }}>▾</span>
      </div>
    </div>
  )
}

function MarketplacePicker({ value, onChange }) {
  return (
    <div className="mb-4">
      <label style={{ display:'block', fontSize:'12px', fontWeight:600, color:'#888', marginBottom:'8px', letterSpacing:'0.5px' }}>
        Marketplace Platform
      </label>
      <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
        {Object.entries(MARKETPLACES).map(([mp, { color, icon, fee }]) => {
          const active = value === mp
          return (
            <button
              key={mp}
              onClick={() => onChange(mp)}
              style={{
                flex:1, minWidth:'90px', padding:'10px 8px', borderRadius:'10px',
                border: active ? `2px solid ${color}` : '1px solid #2a2a2a',
                background: active ? `${color}22` : '#1c1c1c',
                color: active ? color : '#666',
                fontFamily:"'Syne',sans-serif", fontSize:'13px', fontWeight: active ? 700 : 500,
                cursor:'pointer', transition:'all 0.2s',
                boxShadow: active ? `0 0 16px ${color}44` : 'none',
                display:'flex', flexDirection:'column', alignItems:'center', gap:'4px'
              }}
            >
              <span style={{ fontSize:'20px' }}>{icon}</span>
              <span>{mp}</span>
              {fee > 0 && <span style={{ fontSize:'10px', opacity:0.7, fontFamily:"'DM Mono',monospace" }}>+{(fee*100).toFixed(0)}% fee</span>}
              {fee === 0 && <span style={{ fontSize:'10px', opacity:0.7, fontFamily:"'DM Mono',monospace" }}>No fee</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ResultCard({ label, value, sub, accent, huge }) {
  return (
    <div
      className={huge ? 'glow-card animate-count' : ''}
      style={{
        background: huge
          ? 'linear-gradient(135deg, #1c1500 0%, #2a1f00 100%)'
          : accent
          ? 'rgba(245,197,24,0.08)'
          : '#1c1c1c',
        border: huge
          ? '1px solid #f5c518'
          : accent
          ? '1px solid rgba(245,197,24,0.3)'
          : '1px solid #2a2a2a',
        borderRadius:'12px',
        padding: huge ? '20px' : '14px',
        textAlign: huge ? 'center' : 'left',
        transition:'transform 0.2s',
        gridColumn: huge ? '1 / -1' : undefined,
      }}
    >
      <div style={{ fontSize:'10px', fontWeight:700, letterSpacing:'1.5px', color:'#666', textTransform:'uppercase', marginBottom:'6px', fontFamily:"'DM Mono',monospace" }}>
        {label}
      </div>
      <div style={{
        fontSize: huge ? 'clamp(38px, 10vw, 56px)' : '20px',
        fontWeight:800,
        color: huge ? '#f5c518' : accent ? '#f5c518' : '#f0f0f0',
        lineHeight:1,
        textShadow: huge ? '0 0 40px rgba(245,197,24,0.4)' : 'none',
        fontFamily:"'Syne',sans-serif"
      }}>
        {value}
      </div>
      {sub && <div style={{ fontSize:'11px', color:'#555', marginTop:'6px', fontFamily:"'DM Mono',monospace" }}>{sub}</div>}
    </div>
  )
}

function ProfitMeter({ percent }) {
  const color = percent >= 25 ? '#4ade80' : percent >= 15 ? '#f5c518' : '#f87171'
  const label = percent >= 25 ? 'Excellent' : percent >= 15 ? 'Good' : 'Low'
  return (
    <div style={{ marginTop:'12px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'8px' }}>
        <span style={{ fontSize:'11px', color:'#666', fontFamily:"'DM Mono',monospace", letterSpacing:'1px', textTransform:'uppercase' }}>Profit Margin</span>
        <span style={{ fontSize:'13px', fontWeight:700, color, fontFamily:"'DM Mono',monospace" }}>
          {percent.toFixed(1)}% · {label}
        </span>
      </div>
      <div style={{ height:'8px', background:'#1c1c1c', borderRadius:'99px', overflow:'hidden', border:'1px solid #2a2a2a' }}>
        <div
          className="animate-bar-fill"
          style={{
            height:'100%', width:`${Math.min(percent, 100)}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            borderRadius:'99px',
            transition:'width 0.5s cubic-bezier(0.4,0,0.2,1), background 0.3s',
            boxShadow: `0 0 10px ${color}66`,
          }}
        />
      </div>
    </div>
  )
}

function RangeCard({ platform, color, range }) {
  return (
    <div style={{
      background:'#1c1c1c', border:`1px solid ${color}33`, borderRadius:'10px', padding:'14px',
      borderLeft: `3px solid ${color}`
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'6px' }}>
        <div style={{ width:'8px', height:'8px', borderRadius:'50%', background:color }} />
        <span style={{ fontSize:'11px', fontWeight:700, color:'#888', letterSpacing:'1px', textTransform:'uppercase', fontFamily:"'DM Mono',monospace" }}>
          {platform}
        </span>
      </div>
      <div style={{ fontSize:'16px', fontWeight:700, color:'#f0f0f0', fontFamily:"'DM Mono',monospace" }}>{range}</div>
      <div style={{ fontSize:'10px', color:'#555', marginTop:'3px', fontFamily:"'DM Mono',monospace" }}>suggested price range</div>
    </div>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [cost, setCost]         = useState(280)
  const [margin, setMargin]     = useState(80)
  const [packaging, setPack]    = useState(10)
  const [ads, setAds]           = useState(20)
  const [returnPct, setReturn]  = useState(10)
  const [gst, setGst]           = useState(5)
  const [weight, setWeight]     = useState('500-1000')
  const [marketplace, setMp]    = useState('Meesho')
  const [copied, setCopied]     = useState(false)
  const [downloading, setDl]    = useState(false)
  const resultRef               = useRef(null)
  const [priceKey, setPriceKey] = useState(0) // force re-render animation

  const shipping   = SHIPPING[weight].fee
  const mpFeeRate  = MARKETPLACES[marketplace].fee
  const mpColor    = MARKETPLACES[marketplace].color

  const baseCost       = cost + packaging + ads + shipping
  const gstAmount      = +(baseCost * gst / 100).toFixed(2)
  const subtotal       = baseCost + gstAmount + margin
  const returnLossAmt  = +(subtotal * returnPct / 100).toFixed(2)
  const mpFee          = +((subtotal + returnLossAmt) * mpFeeRate).toFixed(2)
  const sellingPrice   = Math.ceil(subtotal + returnLossAmt + mpFee)
  const profitPercent  = +((margin / sellingPrice) * 100).toFixed(2)

  const meeshoLow  = sellingPrice - 10
  const meeshoHigh = sellingPrice + 30
  const amazonLow  = sellingPrice + 20
  const amazonHigh = sellingPrice + 80

  useEffect(() => { setPriceKey(k => k + 1) }, [sellingPrice])

  const breakdown = `╔══════════════════════════════╗
      ClothProfit Calculator
╚══════════════════════════════╝

Platform     : ${marketplace}
Weight       : ${SHIPPING[weight].label}

Product Cost : ₹${cost}
Packaging    : ₹${packaging}
Ads & Misc   : ₹${ads}
Shipping     : ₹${shipping}
GST (${gst}%)   : ₹${gstAmount}
Return Loss  : ₹${returnLossAmt}
${mpFee > 0 ? `${marketplace} Fee  : ₹${mpFee}\n` : ''}Profit Margin: ₹${margin}
──────────────────────────────
SELLING PRICE: ₹${sellingPrice}
Profit %     : ${profitPercent}%
──────────────────────────────
Meesho Range : ₹${meeshoLow} – ₹${meeshoHigh}
Amazon Range : ₹${amazonLow} – ₹${amazonHigh}`

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(breakdown).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }, [breakdown])

  const handleDownload = useCallback(async () => {
    if (!resultRef.current || downloading) return
    setDl(true)
    try {
      const canvas = await html2canvas(resultRef.current, {
        backgroundColor: '#0f0f0f',
        scale: 2,
        useCORS: true,
        logging: false,
      })
      const a = document.createElement('a')
      a.download = `clothprofit-₹${sellingPrice}.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
    } catch (e) {
      alert('Download failed. Use Copy instead.')
    } finally {
      setDl(false)
    }
  }, [sellingPrice, downloading])

  return (
    <div style={{ background:'#0a0a0a', minHeight:'100vh', fontFamily:"'Syne',sans-serif" }}>

      {/* ── Header ── */}
      <div style={{
        background:'linear-gradient(135deg, #111 0%, #1a1500 100%)',
        borderBottom:'1px solid #1e1e1e',
        padding:'20px 20px 16px',
        textAlign:'center',
        position:'relative',
        overflow:'hidden'
      }}>
        <div style={{
          position:'absolute', top:'-50px', left:'50%', transform:'translateX(-50%)',
          width:'300px', height:'120px',
          background:'radial-gradient(ellipse, rgba(245,197,24,0.2) 0%, transparent 70%)',
          pointerEvents:'none'
        }} />
        <div style={{ fontSize:'clamp(20px,5vw,30px)', fontWeight:800, color:'#f5c518', position:'relative', letterSpacing:'-0.5px' }}>
          Cloth<span style={{ color:'#f0f0f0' }}>Profit</span> Calculator
        </div>
        <div style={{ fontSize:'11px', color:'#555', fontFamily:"'DM Mono',monospace", marginTop:'4px', letterSpacing:'2px' }}>
          MEESHO · AMAZON · FLIPKART
        </div>
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:'6px', marginTop:'10px' }}>
          <span className="live-dot" style={{ display:'inline-block', width:'7px', height:'7px', borderRadius:'50%', background:'#4ade80' }} />
          <span style={{ fontSize:'10px', color:'#4ade80', fontFamily:"'DM Mono',monospace", fontWeight:700, letterSpacing:'1px' }}>LIVE CALCULATIONS</span>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ maxWidth:'900px', margin:'0 auto', padding:'20px 16px 60px' }}>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(340px, 1fr))', gap:'16px' }}>

          {/* ── LEFT: Inputs ── */}
          <div>
            {/* Cost Panel */}
            <div style={{ background:'#141414', border:'1px solid #1e1e1e', borderRadius:'14px', padding:'20px', marginBottom:'16px' }}>
              <SectionTitle icon="📦">Cost Inputs</SectionTitle>
              <NumInput label="Product / Manufacturing Cost" value={cost} onChange={setCost} />
              <NumInput label="Desired Profit Margin (₹)" value={margin} onChange={setMargin} />
              <NumInput label="Packaging Cost" value={packaging} onChange={setPack} />
              <NumInput label="Ads & Misc Charges" value={ads} onChange={setAds} />
            </div>

            {/* Config Panel */}
            <div style={{ background:'#141414', border:'1px solid #1e1e1e', borderRadius:'14px', padding:'20px', marginBottom:'16px' }}>
              <SectionTitle icon="⚙️">Configuration</SectionTitle>
              <WeightSelect value={weight} onChange={setWeight} />
              <div style={{ borderTop:'1px solid #1e1e1e', margin:'16px 0' }} />
              <PillRow label="Return Loss %" options={RETURN_OPTIONS} value={returnPct} onChange={setReturn} format={v => `${v}%`} />
              <PillRow label="GST Rate" options={GST_OPTIONS} value={gst} onChange={setGst} format={v => `${v}%`} />
            </div>

            {/* Marketplace Panel */}
            <div style={{ background:'#141414', border:'1px solid #1e1e1e', borderRadius:'14px', padding:'20px', marginBottom:'16px' }}>
              <SectionTitle icon="🏪">Marketplace</SectionTitle>
              <MarketplacePicker value={marketplace} onChange={setMp} />
            </div>
          </div>

          {/* ── RIGHT: Results ── */}
          <div ref={resultRef}>
            <div style={{ background:'#141414', border:'1px solid #1e1e1e', borderRadius:'14px', padding:'20px', marginBottom:'16px' }}>
              <SectionTitle icon="💰">Price Breakdown</SectionTitle>

              {/* Main price grid */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'10px' }}>
                <ResultCard label="Base Cost" value={`₹${baseCost}`} />
                <ResultCard label="Shipping" value={`₹${shipping}`} sub={SHIPPING[weight].label} />
                <ResultCard label={`GST ${gst}%`} value={`₹${gstAmount}`} />
                <ResultCard label={`Return Loss ${returnPct}%`} value={`₹${returnLossAmt}`} />
                <ResultCard label="Your Profit" value={`₹${margin}`} accent />
                {mpFee > 0
                  ? <ResultCard label={`${marketplace} Fee`} value={`₹${mpFee}`} />
                  : <ResultCard label="Platform Fee" value="₹0" sub="Meesho: Free" />
                }
              </div>

              {/* BIG selling price */}
              <div key={priceKey}>
                <ResultCard
                  label="Recommended Selling Price"
                  value={`₹${sellingPrice}`}
                  sub={`${marketplace} · GST ${gst}% · ${SHIPPING[weight].label}`}
                  huge
                />
              </div>

              {/* Profit bar */}
              <ProfitMeter percent={profitPercent} />
            </div>

            {/* ── Suggested Ranges ── */}
            <div style={{ background:'#141414', border:'1px solid #1e1e1e', borderRadius:'14px', padding:'20px', marginBottom:'16px' }}>
              <SectionTitle icon="📊">Suggested Price Ranges</SectionTitle>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
                <RangeCard platform="Meesho" color="#f43397" range={`₹${meeshoLow} – ₹${meeshoHigh}`} />
                <RangeCard platform="Amazon" color="#ff9900" range={`₹${amazonLow} – ₹${amazonHigh}`} />
              </div>
            </div>

            {/* ── Cost Breakdown Visual ── */}
            <div style={{ background:'#141414', border:'1px solid #1e1e1e', borderRadius:'14px', padding:'20px', marginBottom:'16px' }}>
              <SectionTitle icon="📈">Cost Structure</SectionTitle>
              {[
                { label:'Product Cost', value:cost, color:'#f5c518' },
                { label:'Packaging', value:packaging, color:'#a78bfa' },
                { label:'Ads & Misc', value:ads, color:'#f87171' },
                { label:'Shipping', value:shipping, color:'#60a5fa' },
                { label:`GST (${gst}%)`, value:gstAmount, color:'#34d399' },
                { label:`Return Loss (${returnPct}%)`, value:returnLossAmt, color:'#fb923c' },
                { label:'Profit Margin', value:margin, color:'#4ade80' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ marginBottom:'8px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                    <span style={{ fontSize:'11px', color:'#888', fontFamily:"'DM Mono',monospace" }}>{label}</span>
                    <span style={{ fontSize:'11px', fontWeight:700, color, fontFamily:"'DM Mono',monospace" }}>₹{value}</span>
                  </div>
                  <div style={{ height:'4px', background:'#1c1c1c', borderRadius:'99px', overflow:'hidden' }}>
                    <div style={{
                      height:'100%',
                      width:`${Math.min((value / sellingPrice) * 100, 100)}%`,
                      background:color,
                      borderRadius:'99px',
                      transition:'width 0.5s cubic-bezier(0.4,0,0.2,1)',
                      opacity:0.8
                    }} />
                  </div>
                </div>
              ))}
            </div>

            {/* ── Action Buttons ── */}
            <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
              <button
                onClick={handleCopy}
                style={{
                  flex:1, minWidth:'140px', padding:'14px 20px', borderRadius:'10px', border:'none',
                  background: copied ? '#166534' : '#f5c518',
                  color: copied ? '#4ade80' : '#000',
                  fontFamily:"'Syne',sans-serif", fontSize:'13px', fontWeight:700,
                  cursor:'pointer', transition:'all 0.2s',
                  boxShadow: copied ? 'none' : '0 4px 20px rgba(245,197,24,0.3)',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:'8px'
                }}
              >
                {copied ? '✓ Copied!' : '📋 Copy Breakdown'}
              </button>
              <button
                onClick={handleDownload}
                disabled={downloading}
                style={{
                  flex:1, minWidth:'140px', padding:'14px 20px', borderRadius:'10px',
                  border:'1px solid #2a2a2a', background: downloading ? '#111' : '#1c1c1c',
                  color: downloading ? '#555' : '#f0f0f0',
                  fontFamily:"'Syne',sans-serif", fontSize:'13px', fontWeight:700,
                  cursor: downloading ? 'not-allowed' : 'pointer', transition:'all 0.2s',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:'8px'
                }}
              >
                {downloading ? '⏳ Saving...' : '📥 Download PNG'}
              </button>
            </div>
          </div>
        </div>

        {/* ── Info strip ── */}
        <div style={{
          marginTop:'24px', background:'#141414', border:'1px solid #1e1e1e',
          borderRadius:'12px', padding:'16px 20px',
          display:'flex', flexWrap:'wrap', gap:'16px', justifyContent:'space-between'
        }}>
          {[
            { label:'Total Investment', value:`₹${baseCost + gstAmount + returnLossAmt}` },
            { label:'Net Profit per Sale', value:`₹${(margin - returnLossAmt * returnPct/100).toFixed(0)}` },
            { label:'Break-even Price', value:`₹${Math.ceil(baseCost + gstAmount)}` },
            { label:'Profit %', value:`${profitPercent}%` },
          ].map(({ label, value }) => (
            <div key={label} style={{ textAlign:'center' }}>
              <div style={{ fontSize:'10px', color:'#555', fontFamily:"'DM Mono',monospace", letterSpacing:'1px', textTransform:'uppercase', marginBottom:'4px' }}>{label}</div>
              <div style={{ fontSize:'18px', fontWeight:800, color:'#f5c518' }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer ── */}
      <div style={{ textAlign:'center', padding:'20px', borderTop:'1px solid #1a1a1a' }}>
        <div style={{ fontSize:'11px', color:'#333', fontFamily:"'DM Mono',monospace" }}>
          ClothProfit Calculator · Made for Indian Sellers · All prices in ₹ INR
        </div>
      </div>
    </div>
  )
}
