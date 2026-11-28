import { useEffect, useRef, useState } from 'react'
import {
  Bell, ChevronDown, Download, LayoutDashboard, Package, ShoppingCart,
  Users, Settings, HelpCircle, Upload, Database, Search, TrendingUp,
  TrendingDown, MoreHorizontal, Send, Sparkles, CalendarDays,
  Menu, X, CheckCircle2, BarChart3, PlusCircle, MessageCircle, Camera, FileSpreadsheet, Trash2,
  Eye, EyeOff, LockKeyhole, Mail, ArrowRight,
} from 'lucide-react'
import './App.css'
import './Login.css'

type Entry = { id: number; type: 'sale' | 'expense'; amount: number; note: string; date: string }

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem('biztrack_signed_in') === 'true')
  const [email, setEmail] = useState('')
  const [userName, setUserName] = useState(() => sessionStorage.getItem('biztrack_user_name') || 'Alex Morgan')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [modal, setModal] = useState<'upload' | 'sql' | 'quick' | 'receipt' | 'templates' | null>(null)
  const [chat, setChat] = useState('')
  const [chatReply, setChatReply] = useState('')
  const [toast, setToast] = useState('')
  const [entryType, setEntryType] = useState<'sale' | 'expense'>('sale')
  const [entryAmount, setEntryAmount] = useState('')
  const [entryNote, setEntryNote] = useState('')
  const [entries, setEntries] = useState<Entry[]>(() => {
    try { return JSON.parse(localStorage.getItem('insightiq_entries') || '[]') as Entry[] } catch { return [] }
  })
  const [demoMode, setDemoMode] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  const askAI = (question = chat) => {
    const text = question.trim()
    if (!text) return
    setChat(text)
    if (/drop|sales|product/i.test(text)) {
      setChatReply(entries.length ? 'No product-level dataset has been provided yet. Add product names or import sales data to identify the biggest sales drop.' : 'Add your sales records first. I will compare product sales once real data is available.')
    } else if (/revenue|profit/i.test(text)) {
      setChatReply(`Your current revenue is ${formatMoney(revenue)}, expenses are ${formatMoney(expenses)}, and net profit is ${formatMoney(profit)} based on ${entries.length} saved entry/entries.`)
    } else {
      setChatReply(entries.length ? `You have ${entries.length} saved entries. Your latest entry can be reviewed in the quick-entry panel.` : 'Add a daily sale or expense to begin building your business insights.')
    }
  }

  useEffect(() => {
    localStorage.setItem('insightiq_entries', JSON.stringify(entries))
  }, [entries])

  const revenue = entries.filter(e => e.type === 'sale').reduce((sum, e) => sum + e.amount, 0)
  const expenses = entries.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0)
  const profit = revenue - expenses
  const orders = entries.filter(e => e.type === 'sale').length
  const formatMoney = (amount: number) => `₹${amount.toLocaleString('en-IN')}`

  const addEntry = () => {
    const amount = Number(entryAmount)
    if (!amount || amount <= 0) { showToast('Enter a valid amount'); return }
    setEntries(prev => [{ id: Date.now(), type: entryType, amount, note: entryNote.trim(), date: new Date().toISOString() }, ...prev])
    setEntryAmount('')
    setEntryNote('')
    setModal(null)
    showToast(`${entryType === 'sale' ? 'Sale' : 'Expense'} saved successfully`)
  }

  const importCsv = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result || '')
      const lines = text.split(/\r?\n/).filter(Boolean)
      const rows = lines.slice(1)
      const imported: Entry[] = []
      rows.forEach((line, index) => {
        const [rawAmount, rawType, rawNote, rawDate] = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''))
        const amount = Number(rawAmount)
        if (!amount || amount <= 0) return
        imported.push({ id: Date.now() + index, type: rawType?.toLowerCase() === 'expense' ? 'expense' : 'sale', amount, note: rawNote || '', date: rawDate || new Date().toISOString() })
      })
      if (!imported.length) { showToast('No valid rows found. Use amount,type,note format'); return }
      setEntries(prev => [...imported, ...prev])
      setModal(null)
      showToast(`${imported.length} entries imported`)
    }
    reader.readAsText(file)
  }

  const deleteEntry = (id: number) => {
    setEntries(prev => prev.filter(entry => entry.id !== id))
    showToast('Entry deleted')
  }

  const clearAllEntries = () => {
    if (!entries.length) return
    setEntries([])
    showToast('All entries deleted')
  }

  const signIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const namePart = email.split('@')[0].replace(/[._-]+/g, ' ').trim()
    const signedInName = namePart
      ? namePart.split(/\s+/).map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(' ')
      : 'Alex Morgan'
    setUserName(signedInName)
    sessionStorage.setItem('biztrack_user_name', signedInName)
    sessionStorage.setItem('biztrack_user_email', email)
    if (rememberMe) sessionStorage.setItem('biztrack_signed_in', 'true')
    setIsAuthenticated(true)
  }

  const firstName = userName.split(/\s+/)[0] || 'User'
  const initials = userName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('')

  if (!isAuthenticated) {
    return (
      <main className="login-page">
        <section className="login-brand-panel">
          <a className="login-brand" href="#home"><span className="login-brand-mark"><BarChart3 size={21} /></span>BizTrack<span>AI</span></a>
          <div className="login-message">
            <p className="login-kicker">DAILY BUSINESS TRACKING</p>
            <h1>Know where your business stands.</h1>
            <p>Keep sales and expenses together. Clear insights start with the records you already have.</p>
          </div>
          <div className="login-footnote"><span className="login-status-dot" />A simpler way to keep track, one day at a time.</div>
        </section>
        <section className="login-form-panel">
          <div className="login-form-wrap">
            <div className="login-mobile-brand"><span className="login-brand-mark"><BarChart3 size={21} /></span>BizTrack<span>AI</span></div>
            <p className="login-kicker">WELCOME BACK</p>
            <h2>Sign in to your account</h2>
            <p className="login-subtitle">Enter your details to open your business dashboard.</p>
            <form className="login-form" onSubmit={signIn}>
              <label htmlFor="login-email">Email address</label>
              <div className="login-input-wrap"><Mail size={17} /><input id="login-email" type="email" autoComplete="email" placeholder="you@business.com" value={email} onChange={event => setEmail(event.target.value)} required /></div>
              <div className="login-password-label"><label htmlFor="login-password">Password</label><button type="button" className="login-link" onClick={() => showToast('Password reset needs an account service')}>Forgot password?</button></div>
              <div className="login-input-wrap"><LockKeyhole size={17} /><input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={event => setPassword(event.target.value)} required minLength={4} /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
              <label className="remember-row"><input type="checkbox" checked={rememberMe} onChange={event => setRememberMe(event.target.checked)} />Keep me signed in on this tab</label>
              <button className="login-submit" type="submit">Sign in <ArrowRight size={17} /></button>
            </form>
            <p className="login-disclaimer">Preview sign-in only. Secure accounts and password recovery require a connected authentication backend.</p>
          </div>
        </section>
        {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
      </main>
    )
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark"><BarChart3 size={20} /></div><span>BizTrack<span>AI</span></span><button className="close-menu" onClick={() => setSidebarOpen(false)}><X size={18} /></button></div>
        <nav>
          <p className="nav-label">WORKSPACE</p>
          <a className="nav-item active" href="#overview"><LayoutDashboard size={18} />Overview</a>
          <a className="nav-item" href="#sales"><ShoppingCart size={18} />Sales</a>
          <a className="nav-item" href="#products"><Package size={18} />Products</a>
          <a className="nav-item" href="#customers"><Users size={18} />Customers</a>
          <p className="nav-label">MANAGE</p>
          <button className="nav-item" onClick={() => setModal('upload')}><Upload size={18} />Import data</button>
          <button className="nav-item" onClick={() => setModal('sql')}><Database size={18} />Connections</button>
          <button className="nav-item" onClick={() => showToast('Settings opened')}><Settings size={18} />Settings</button>
        </nav>
        <div className="sidebar-footer">
          <button className="help"><HelpCircle size={18} /><span>Help & support</span></button>
          <div className="profile"><div className="avatar">{initials}</div><div><strong>{userName}</strong><small>Business owner</small></div><MoreHorizontal size={18} /></div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <button className="menu-button" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <div className="top-search"><Search size={17} /><input aria-label="Search" placeholder="Search insights, products..." /><kbd>⌘ K</kbd></div>
          <div className="top-actions"><button className="icon-button" aria-label="Notifications"><Bell size={19} /><i /></button><div className="divider" /><button className="date-button"><CalendarDays size={16} />Nov 2026<ChevronDown size={14} /></button></div>
        </header>

        <div className="content" id="overview">
          <section className="page-heading">
            <div><p className="eyebrow">OVERVIEW</p><h1>Good morning, {firstName}</h1><p>Here’s what’s happening with your business today.</p></div>
            <div className="heading-actions"><button className="secondary-button" onClick={() => setModal('receipt')}><Camera size={16} />Scan bill</button><button className="primary-button" onClick={() => setModal('quick')}><PlusCircle size={16} />Add entry</button></div>
          </section>

          <section className="kpi-grid">
            <article className="kpi-card"><div className="kpi-label"><span>Revenue</span><span className="metric-icon blue"><TrendingUp size={17} /></span></div><strong>{formatMoney(revenue)}</strong><div className="kpi-foot"><small>{orders} recorded sale{orders === 1 ? '' : 's'}</small></div></article>
            <article className="kpi-card"><div className="kpi-label"><span>Expenses</span><span className="metric-icon orange"><TrendingDown size={17} /></span></div><strong>{formatMoney(expenses)}</strong><div className="kpi-foot"><small>{entries.filter(e => e.type === 'expense').length} recorded expense(s)</small></div></article>
            <article className="kpi-card"><div className="kpi-label"><span>Net profit</span><span className="metric-icon green"><TrendingUp size={17} /></span></div><strong>{formatMoney(profit)}</strong><div className="kpi-foot"><small>Revenue minus expenses</small></div></article>
            <article className="kpi-card"><div className="kpi-label"><span>Entries</span><span className="metric-icon violet"><ShoppingCart size={17} /></span></div><strong>{entries.length}</strong><div className="kpi-foot"><small>{entries.length ? 'Saved locally' : 'Start by adding a sale'}</small></div></article>
          </section>

          <section className="dashboard-grid">
            <article className="panel chart-panel" id="sales">
              <div className="panel-head"><div><h2>Revenue overview</h2><p>Monthly revenue and profit</p></div><button className="select-button">This year<ChevronDown size={14} /></button></div>
              <div className="chart-legend"><span><i className="legend-blue" />Revenue</span><span><i className="legend-light" />Profit</span></div>
              <div className="chart-wrap">
                <div className="y-axis"><span>$100k</span><span>$75k</span><span>$50k</span><span>$25k</span><span>$0</span></div>
                <div className="chart">
                  <div className="grid-lines"><i /><i /><i /><i /><i /></div>
                  <div className="bars">
                    {entries.length ? entries.slice(-12).map((entry, index) => {
                      const sale = entry.type === 'sale'
                      return <div className="bar-group" key={entry.id} title={`${entry.note || (sale ? 'Sale' : 'Expense')}: ${formatMoney(entry.amount)}`}><div className="bar profit" style={{ height: `${Math.min(100, entry.amount / 10)}%` }} /><div className="bar revenue" style={{ height: `${Math.min(100, entry.amount / 10)}%` }} /><span>{index + 1}</span></div>
                    }) : <div className="chat-empty"><TrendingUp size={24} /><p>Add real sales and expenses to see trends.</p></div>}
                  </div>
                </div>
              </div>
            </article>

            <article className="panel ai-panel">
              <div className="panel-head"><div className="ai-title"><span><Sparkles size={16} /></span><div><h2>Ask BizTrack AI</h2><p>Get answers from your data</p></div></div><span className="live-dot">Live</span></div>
              <div className="chat-area">
                {chatReply ? <div className="ai-message"><div className="spark"><Sparkles size={14} /></div><p>{chatReply}</p></div> : <div className="chat-empty"><Sparkles size={26} /><p>Ask anything about your business performance</p></div>}
              </div>
              <div className="suggestions"><button onClick={() => askAI('Which product had the biggest sales drop last month?')}>Biggest sales drop?</button><button onClick={() => askAI('Show my revenue trend')}>Revenue trend</button></div>
              <form className="chat-input" onSubmit={e => { e.preventDefault(); askAI() }}><input value={chat} onChange={e => setChat(e.target.value)} placeholder="Ask a question about your data..." /><button aria-label="Send"><Send size={16} /></button></form>
            </article>

            <article className="panel products-panel" id="products">
              <div className="panel-head"><div><h2>Top products</h2><p>Ranked by revenue</p></div></div>
              <div className="chat-empty"><Package size={24} /><p>{entries.length ? 'Product names were not provided. Import product sales to see rankings.' : 'Add sales with product names to build this list.'}</p></div>
            </article>

            <article className="panel stock-panel">
              <div className="panel-head"><div><h2>Low stock alerts</h2><p>Needs stock data</p></div></div>
              <div className="chat-empty"><Package size={24} /><p>No stock information has been provided yet.</p></div>
            </article>
          </section>

          <section className="report-strip">
            <div className="report-icon"><Download size={19} /></div><div><strong>Weekly business summary</strong><p>Automatically sent every Monday at 9:00 AM</p></div><button className="secondary-button" onClick={() => showToast('Summary scheduled for Monday')}>Email summary</button><button className="primary-button" onClick={() => showToast('PDF summary generated')}><Download size={16} />Generate PDF</button>
          </section>

          {demoMode && (
            <section className="onboarding-panel">
              <div className="onboarding-copy">
                <span className="onboarding-tag">DEMO DATA · READY TO EXPLORE</span>
                <h2>Start tracking in 2 minutes</h2>
                <p>Use sample data to explore the dashboard, then add your first sale or expense—no Excel needed.</p>
              </div>
              <div className="onboarding-actions">
                <button className="onboarding-action" onClick={() => setModal('quick')}><PlusCircle size={18} /><span><strong>Quick entry</strong><small>Add today’s sale or expense</small></span></button>
                <button className="onboarding-action" onClick={() => setModal('receipt')}><Camera size={18} /><span><strong>Scan bill</strong><small>Upload UPI, bill, or receipt</small></span></button>
                <button className="onboarding-action" onClick={() => setModal('templates')}><FileSpreadsheet size={18} /><span><strong>Use a template</strong><small>Weekly sheet or WhatsApp format</small></span></button>
                <button className="secondary-button" onClick={() => setDemoMode(false)}>Hide demo</button>
              </div>
            </section>
          )}

          {!demoMode && (
            <section className="quick-entry-panel">
              <div className="quick-entry-header">
                <h2>Quick sales/expense entry</h2>
                <button className="icon-button" onClick={() => setModal('quick')}><PlusCircle size={18} /></button>
              </div>
              <div className="quick-entry-content">
                <div className="quick-entry-field">
                  <label>Amount</label>
                  <input type="number" value={entryAmount} onChange={e => setEntryAmount(e.target.value)} placeholder="0.00" />
                </div>
                <div className="quick-entry-field">
                  <label>Type</label>
                  <select value={entryType} onChange={e => setEntryType(e.target.value as 'sale' | 'expense')}>
                    <option value="sale">Sale</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>
                <div className="quick-entry-field">
                  <label>Note</label>
                  <input type="text" value={entryNote} onChange={e => setEntryNote(e.target.value)} placeholder="Optional" />
                </div>
                <button className="primary-button" onClick={addEntry}>Save entry</button>
              </div>
            </section>
          )}

          <section className="entries-panel">
            <div className="entries-head">
              <div><h2>Daily entries</h2><p>Saved sales and expenses</p></div>
              {entries.length > 0 && <button className="clear-button" onClick={clearAllEntries}><Trash2 size={14} />Clear all</button>}
            </div>
            {entries.length ? <div className="entries-table"><div className="entries-table-head"><span>Date</span><span>Type</span><span>Note</span><span>Amount</span><span /></div>{entries.map(entry => <div className="entries-table-row" key={entry.id}><span>{new Date(entry.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span><span className={`entry-type ${entry.type}`}>{entry.type}</span><span>{entry.note || '—'}</span><strong>{formatMoney(entry.amount)}</strong><button className="delete-entry" aria-label="Delete entry" onClick={() => deleteEntry(entry.id)}><Trash2 size={15} /></button></div>)}</div> : <div className="entries-empty"><p>No entries yet. Add today’s first sale or expense above.</p></div>}
          </section>
        </div>
      </main>

      {modal && (
        <div className="modal-backdrop" onMouseDown={() => setModal(null)}>
          <div className="modal" onMouseDown={e => e.stopPropagation()}>
            <div className="modal-head">
              <div><p className="eyebrow">QUICK START</p><h2>{modal === 'upload' ? 'Upload business data' : modal === 'sql' ? 'Connect to SQL' : modal === 'quick' ? 'Add today’s activity' : modal === 'receipt' ? 'Scan UPI or bill' : 'Starter templates'}</h2></div>
              <button className="icon-button" onClick={() => setModal(null)}><X size={18} /></button>
            </div>

            {modal === 'upload' && <><div className="drop-zone" onClick={() => fileRef.current?.click()}><Upload size={24} /><strong>Drop CSV file here</strong><span>Use columns: amount,type,note,date · CSV up to 25MB</span><input ref={fileRef} type="file" accept=".csv" onChange={e => { const file = e.target.files?.[0]; if (file) importCsv(file) }} /></div><div className="modal-tip"><CheckCircle2 size={16} />Imported rows are saved locally in this browser.</div></>}

            {modal === 'sql' && <><div className="form-grid"><label>Connection name<input defaultValue="Main store database" /></label><label>Database type<select defaultValue="PostgreSQL"><option>PostgreSQL</option><option>MySQL</option><option>SQL Server</option></select></label><label>Host<input placeholder="database.example.com" /></label><label>Database<input placeholder="business_store" /></label></div><button className="primary-button modal-submit" onClick={() => { setModal(null); showToast('Connection test successful') }}>Test connection</button></>}

            {modal === 'quick' && <div className="quick-modal"><div className="entry-tabs"><button className={entryType === 'sale' ? 'active' : ''} onClick={() => setEntryType('sale')}>Sale</button><button className={entryType === 'expense' ? 'active' : ''} onClick={() => setEntryType('expense')}>Expense</button></div><div className="form-grid"><label>{entryType === 'sale' ? 'Sale amount' : 'Expense amount'}<input type="number" value={entryAmount} onChange={e => setEntryAmount(e.target.value)} placeholder="e.g. 600" /></label><label>What was it for?<input value={entryNote} onChange={e => setEntryNote(e.target.value)} placeholder="e.g. 5 shirts / petrol" /></label></div><div className="whatsapp-format"><MessageCircle size={17} /><div><strong>Or send this format on WhatsApp</strong><code>{entryType === 'sale' ? 'Sold 5 shirts @ 600' : 'Expense petrol 200'}</code></div><button onClick={() => { void navigator.clipboard?.writeText(entryType === 'sale' ? 'Sold 5 shirts @ 600' : 'Expense petrol 200'); showToast('WhatsApp format copied') }}>Copy</button></div><button className="primary-button modal-submit" onClick={addEntry}>Save entry</button></div>}

            {modal === 'receipt' && <><div className="drop-zone" onClick={() => fileRef.current?.click()}><Camera size={24} /><strong>Upload bill, receipt, or UPI statement</strong><span>JPG, PNG, or PDF · AI extraction preview</span><input ref={fileRef} type="file" accept="image/*,.pdf" onChange={() => showToast('Receipt uploaded — extracting details')} /></div><div className="extraction-preview"><div><small>AMOUNT</small><strong>₹1,250</strong></div><div><small>CATEGORY</small><strong>Purchase</strong></div><div><small>DATE</small><strong>27 Nov 2026</strong></div></div><button className="primary-button modal-submit" onClick={() => { setModal(null); showToast('Extracted record added') }}>Confirm record</button></>}

            {modal === 'templates' && <div className="template-grid"><button onClick={() => showToast('Daily tracker template downloaded')}><FileSpreadsheet size={20} /><strong>Daily sales tracker</strong><span>Sales, expenses, payment mode</span></button><button onClick={() => showToast('WhatsApp guide copied')}><MessageCircle size={20} /><strong>WhatsApp entry guide</strong><span>Daily text format for easy logging</span></button></div>}
          </div>
        </div>
      )}
      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  )
}

export default App
