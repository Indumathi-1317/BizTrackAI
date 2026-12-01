import { useEffect, useRef, useState } from 'react'
import {
  Bell, ChevronDown, Download, LayoutDashboard, ShoppingCart, Package,
  Users, Settings, HelpCircle, Upload, Database, Search, TrendingUp,
  TrendingDown, MoreHorizontal, Send, Sparkles, CalendarDays,
  Menu, X, CheckCircle2, BarChart3, PlusCircle, MessageCircle, Camera, FileSpreadsheet, Trash2, Printer, Pencil,
  Eye, EyeOff, LockKeyhole, Mail, ArrowRight,
} from 'lucide-react'
import './App.css'
import './Login.css'

type BillLine = { productId: number; name: string; quantity: number; unitPrice: number }
type Entry = { id: number; type: 'sale' | 'expense'; amount: number; note: string; date: string; invoiceNumber?: string; items?: BillLine[] }
type Product = { id: number; name: string; unitPrice: number; quantity: number; reorderLevel: number; restockTo: number }
type RestockOrder = { id: number; productId: number; productName: string; quantity: number; createdAt: string; status: 'draft' | 'ordered'; supplierAmount?: number }

function readStored<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) as T : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem('biztrack_signed_in') === 'true')
  const [email, setEmail] = useState('')
  const [userName, setUserName] = useState(() => sessionStorage.getItem('biztrack_user_name') || 'Alex Morgan')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [modal, setModal] = useState<'upload' | 'sql' | 'quick' | 'receipt' | 'templates' | 'invoice' | 'product' | 'restock-confirm' | 'product-delete' | null>(null)
  const [chat, setChat] = useState('')
  const [chatReply, setChatReply] = useState('')
  const [toast, setToast] = useState('')
  const [entryType, setEntryType] = useState<'sale' | 'expense'>('expense')
  const [entryAmount, setEntryAmount] = useState('')
  const [entryNote, setEntryNote] = useState('')
  const [entries, setEntries] = useState<Entry[]>(() => readStored<Entry[]>('insightiq_entries', []))
  const [products, setProducts] = useState<Product[]>(() => readStored<Product[]>('biztrack_products', []))
  const [restockOrders, setRestockOrders] = useState<RestockOrder[]>(() => readStored<RestockOrder[]>('biztrack_restock_orders', []))
  const [productName, setProductName] = useState('')
  const [productPrice, setProductPrice] = useState('')
  const [productQuantity, setProductQuantity] = useState('')
  const [productReorderLevel, setProductReorderLevel] = useState('')
  const [productRestockTo, setProductRestockTo] = useState('')
  const [restockAmount, setRestockAmount] = useState<Record<number, string>>({})
  const [billProductId, setBillProductId] = useState('')
  const [billQuantity, setBillQuantity] = useState('1')
  const [billUnitPrice, setBillUnitPrice] = useState('')
  const [billLines, setBillLines] = useState<BillLine[]>([])
  const [editingProductId, setEditingProductId] = useState<number | null>(null)
  const [confirmRestockId, setConfirmRestockId] = useState<number | null>(null)
  const [restockSupplierAmount, setRestockSupplierAmount] = useState('')
  const [restockQuantity, setRestockQuantity] = useState('')
  const [confirmProductId, setConfirmProductId] = useState<number | null>(null)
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

  useEffect(() => {
    localStorage.setItem('biztrack_products', JSON.stringify(products))
  }, [products])

  useEffect(() => {
    localStorage.setItem('biztrack_restock_orders', JSON.stringify(restockOrders))
  }, [restockOrders])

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

  const openExpenseEntry = () => {
    setEntryType('expense')
    setModal('quick')
  }

  const resetProductForm = () => {
    setEditingProductId(null)
    setProductName('')
    setProductPrice('')
    setProductQuantity('')
    setProductReorderLevel('')
    setProductRestockTo('')
  }

  const openAddProduct = () => {
    resetProductForm()
    setModal('product')
  }

  const openEditProduct = (product: Product) => {
    setEditingProductId(product.id)
    setProductName(product.name)
    setProductPrice(String(product.unitPrice))
    setProductQuantity(String(product.quantity))
    setProductReorderLevel(String(product.reorderLevel))
    setProductRestockTo(String(product.restockTo))
    setModal('product')
  }

  const openInvoice = () => {
    setBillLines([])
    setBillProductId('')
    setBillQuantity('1')
    setBillUnitPrice('')
    setModal('invoice')
  }

  const addBillLine = () => {
    const product = products.find(item => item.id === Number(billProductId))
    const quantity = Number(billQuantity)
    const unitPrice = Number(billUnitPrice)
    if (!product) { showToast('Choose a product'); return }
    if (!Number.isInteger(quantity) || quantity <= 0) { showToast('Enter a whole-number quantity'); return }
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) { showToast('Enter a valid unit price'); return }
    const alreadyAdded = billLines.filter(line => line.productId === product.id).reduce((sum, line) => sum + line.quantity, 0)
    if (alreadyAdded + quantity > product.quantity) { showToast(`Only ${Math.max(0, product.quantity - alreadyAdded)} ${product.name} available`); return }
    setBillLines(previous => [...previous, { productId: product.id, name: product.name, quantity, unitPrice }])
    setBillQuantity('1')
  }

  const completeBill = () => {
    if (!billLines.length) { showToast('Add at least one product to the bill'); return }
    const quantities = new Map<number, number>()
    billLines.forEach(line => quantities.set(line.productId, (quantities.get(line.productId) || 0) + line.quantity))
    for (const [productId, quantity] of quantities) {
      const product = products.find(item => item.id === productId)
      if (!product || product.quantity < quantity) { showToast(`${product?.name || 'A product'} no longer has enough stock`); return }
    }

    const invoiceNumber = `INV-${Date.now()}`
    const now = new Date().toISOString()
    const updatedProducts = products.map(product => ({
      ...product,
      quantity: product.quantity - (quantities.get(product.id) || 0),
    }))
    const newDrafts: RestockOrder[] = []
    updatedProducts.forEach(product => {
      if (product.quantity > product.reorderLevel) return
      const existingDraft = restockOrders.find(order => order.productId === product.id && order.status === 'draft')
      const orderQuantity = Math.max(1, product.restockTo - product.quantity)
      if (existingDraft) {
        newDrafts.push({ ...existingDraft, quantity: orderQuantity })
      } else {
        newDrafts.push({
          id: Date.now() + newDrafts.length,
          productId: product.id,
          productName: product.name,
          quantity: orderQuantity,
          createdAt: now,
          status: 'draft',
        })
      }
    })

    setProducts(updatedProducts)
    if (newDrafts.length) {
      const updatedDraftIds = new Set(newDrafts.map(order => order.id))
      setRestockOrders(previous => [...previous.filter(order => !updatedDraftIds.has(order.id)), ...newDrafts])
    }
    setEntries(previous => [{
      id: Date.now(),
      type: 'sale',
      amount: billLines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0),
      note: invoiceNumber,
      date: now,
      invoiceNumber,
      items: billLines,
    }, ...previous])
    setBillLines([])
    setModal(null)
    showToast(newDrafts.length ? `Bill ${invoiceNumber} saved; restock draft created` : `Bill ${invoiceNumber} saved and stock updated`)
  }

  const addProduct = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = productName.trim()
    const unitPrice = Number(productPrice)
    const quantity = Number(productQuantity)
    const reorderLevel = Number(productReorderLevel)
    const restockTo = Number(productRestockTo)
    if (!name || !Number.isFinite(unitPrice) || unitPrice <= 0 || !Number.isInteger(quantity) || quantity < 0 ||
      !Number.isInteger(reorderLevel) || reorderLevel < 0 || !Number.isInteger(restockTo) || restockTo <= reorderLevel) {
      showToast('Check product price, stock, and reorder quantities')
      return
    }
    if (products.some(product => product.id !== editingProductId && product.name.toLowerCase() === name.toLowerCase())) {
      showToast('A product with this name already exists')
      return
    }
    if (editingProductId !== null) {
      setProducts(previous => previous.map(product => product.id === editingProductId
        ? { ...product, name, unitPrice, quantity, reorderLevel, restockTo }
        : product))
      setRestockOrders(previous => {
        if (quantity > reorderLevel) {
          return previous.filter(order => order.productId !== editingProductId || order.status !== 'draft')
        }
        const existingDraft = previous.find(order => order.productId === editingProductId && order.status === 'draft')
        if (existingDraft) {
          return previous.map(order => order.productId === editingProductId && order.status === 'draft'
            ? { ...order, productName: name, quantity: Math.max(1, restockTo - quantity) }
            : order)
        }
        return [...previous, {
          id: Date.now(),
          productId: editingProductId,
          productName: name,
          quantity: Math.max(1, restockTo - quantity),
          createdAt: new Date().toISOString(),
          status: 'draft',
        }]
      })
      resetProductForm()
      setModal(null)
      showToast(`${name} updated`)
      return
    }
    const product: Product = { id: Date.now(), name, unitPrice, quantity, reorderLevel, restockTo }
    setProducts(previous => [...previous, product])
    if (quantity <= reorderLevel) {
      setRestockOrders(previous => [...previous, {
        id: Date.now(),
        productId: product.id,
        productName: product.name,
        quantity: Math.max(1, restockTo - quantity),
        createdAt: new Date().toISOString(),
        status: 'draft',
      }])
    }
    resetProductForm()
    setModal(null)
    showToast(`${name} added to inventory`)
  }

  const addStock = (productId: number) => {
    const quantity = Number(restockAmount[productId])
    if (!Number.isInteger(quantity) || quantity <= 0) { showToast('Enter a whole-number stock quantity'); return }
    setProducts(previous => previous.map(product => product.id === productId ? { ...product, quantity: product.quantity + quantity } : product))
    setRestockAmount(previous => ({ ...previous, [productId]: '' }))
    showToast('Stock updated')
  }

  const markRestockOrdered = (orderId: number) => {
    const supplierAmount = Number(restockSupplierAmount)
    const quantity = Number(restockQuantity)
    if (!Number.isInteger(quantity) || quantity <= 0) {
      showToast('Enter a valid restock quantity')
      return
    }
    if (!Number.isFinite(supplierAmount) || supplierAmount <= 0) {
      showToast('Enter the supplier amount for the total quantity')
      return
    }
    const order = restockOrders.find(item => item.id === orderId)
    if (!order) {
      showToast('This restock order is no longer available')
      return
    }
    setRestockOrders(previous => previous.map(item => item.id === orderId
      ? { ...item, quantity, status: 'ordered', supplierAmount }
      : item))
    setEntries(previous => [{
      id: Date.now(),
      type: 'expense',
      amount: supplierAmount,
      note: `Restock purchase: ${order.productName} × ${quantity}`,
      date: new Date().toISOString(),
    }, ...previous])
    setModal(null)
    setConfirmRestockId(null)
    setRestockSupplierAmount('')
    setRestockQuantity('')
    showToast(`${formatMoney(supplierAmount)} added to expenses; restock order placed`)
  }

  const requestRestockConfirmation = (orderId: number) => {
    setConfirmRestockId(orderId)
    setRestockSupplierAmount('')
    const order = restockOrders.find(item => item.id === orderId)
    setRestockQuantity(order ? String(order.quantity) : '1')
    setModal('restock-confirm')
  }

  const requestProductDelete = (productId: number) => {
    setConfirmProductId(productId)
    setModal('product-delete')
  }

  const deleteProduct = () => {
    if (confirmProductId === null) return
    const product = products.find(item => item.id === confirmProductId)
    setProducts(previous => previous.filter(item => item.id !== confirmProductId))
    setRestockOrders(previous => previous.filter(order => order.productId !== confirmProductId))
    setModal(null)
    setConfirmProductId(null)
    showToast(`${product?.name || 'Product'} deleted`)
  }

  const printBill = (entry: Entry) => {
    if (!entry.items?.length) return
    const printWindow = window.open('', '_blank', 'width=800,height=700')
    if (!printWindow) { showToast('Allow pop-ups to print this bill'); return }
    const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character] || character)
    const rows = entry.items.map(line => `<tr><td>${escapeHtml(line.name)}</td><td>${line.quantity}</td><td>${formatMoney(line.unitPrice)}</td><td>${formatMoney(line.quantity * line.unitPrice)}</td></tr>`).join('')
    printWindow.document.write(`<!doctype html><html><head><title>${escapeHtml(entry.invoiceNumber || 'Bill')}</title><style>body{font:14px Arial,sans-serif;max-width:760px;margin:40px auto;color:#172033}h1{margin-bottom:4px}p{color:#667085}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{text-align:left;padding:12px;border-bottom:1px solid #ddd}th:last-child,td:last-child{text-align:right}.total{text-align:right;margin-top:20px;font-size:20px;font-weight:bold}@media print{body{margin:0 auto}}</style></head><body><h1>BizTrack AI</h1><p>${escapeHtml(entry.invoiceNumber || 'Bill')} · ${new Date(entry.date).toLocaleString('en-IN')}</p><table><thead><tr><th>Product</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><div class="total">Total: ${formatMoney(entry.amount)}</div><script>window.onload=()=>window.print()</script></body></html>`)
    printWindow.document.close()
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
          <a className="nav-item" href="#inventory"><Package size={18} />Products & stock</a>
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
            <div className="heading-actions"><button className="secondary-button" onClick={openExpenseEntry}><PlusCircle size={16} />Add expense</button><button className="primary-button" onClick={openInvoice}><ShoppingCart size={16} />Create bill</button></div>
          </section>

          <section className="kpi-grid">
            <article className="kpi-card"><div className="kpi-label"><span>Revenue</span><span className="metric-icon blue"><TrendingUp size={17} /></span></div><strong>{formatMoney(revenue)}</strong><div className="kpi-foot"><small>{orders} recorded sale{orders === 1 ? '' : 's'}</small></div></article>
            <article className="kpi-card"><div className="kpi-label"><span>Expenses</span><span className="metric-icon orange"><TrendingDown size={17} /></span></div><strong>{formatMoney(expenses)}</strong><div className="kpi-foot"><small>{entries.filter(e => e.type === 'expense').length} recorded expense(s)</small></div></article>
            <article className="kpi-card"><div className="kpi-label"><span>Net profit</span><span className="metric-icon green"><TrendingUp size={17} /></span></div><strong>{formatMoney(profit)}</strong><div className="kpi-foot"><small>Revenue minus expenses</small></div></article>
            <article className="kpi-card"><div className="kpi-label"><span>Entries</span><span className="metric-icon violet"><ShoppingCart size={17} /></span></div><strong>{entries.length}</strong><div className="kpi-foot"><small>{entries.length ? 'Saved locally' : 'Start by adding a sale'}</small></div></article>
          </section>

          <section className="inventory-panel" id="inventory">
            <div className="inventory-heading">
              <div><h2>Products & inventory</h2><p>Manage selling price, available stock, and reorder levels</p></div>
              <button className="primary-button" onClick={openAddProduct}><PlusCircle size={16} />Add product</button>
            </div>
            {products.length ? <div className="inventory-table">
              <div className="inventory-table-head"><span>Product</span><span>Available</span><span>Unit price</span><span>Reorder at</span><span>Add stock</span><span>Actions</span></div>
              {products.map(product => <div className="inventory-table-row" key={product.id}>
                <strong>{product.name}</strong>
                <span className={product.quantity <= product.reorderLevel ? 'inventory-low' : ''}>{product.quantity}</span>
                <span>{formatMoney(product.unitPrice)}</span>
                <span>{product.reorderLevel}</span>
                <div className="stock-adjust"><input type="number" min="1" step="1" aria-label={`Add ${product.name} stock`} value={restockAmount[product.id] || ''} onChange={event => setRestockAmount(previous => ({ ...previous, [product.id]: event.target.value }))} /><button className="secondary-button" onClick={() => addStock(product.id)}>Add</button></div>
                <div className="product-actions"><button className="product-action-button" aria-label={`Edit ${product.name}`} onClick={() => openEditProduct(product)}><Pencil size={14} /></button><button className="product-action-button delete" aria-label={`Delete ${product.name}`} onClick={() => requestProductDelete(product.id)}><Trash2 size={14} /></button></div>
              </div>)}
            </div> : <div className="entries-empty"><p>Add products with a price and opening stock to start billing.</p></div>}
            <div className="restock-orders">
              <div className="restock-orders-heading"><div><h3>Automatic restock orders</h3><p>Drafts are created when stock reaches the reorder level. No supplier order is sent automatically.</p></div></div>
              {restockOrders.length ? restockOrders.slice().reverse().map(order => <div className="restock-order-row" key={order.id}>
                <div><strong>{order.productName}</strong><small>Order {order.quantity} · {new Date(order.createdAt).toLocaleDateString('en-IN')}{order.supplierAmount ? ` · ${formatMoney(order.supplierAmount)} expense` : ''}</small></div>
                {order.status === 'draft' ? <button className="secondary-button" onClick={() => requestRestockConfirmation(order.id)}>Place restock order</button> : <span className="restock-status">Ordered</span>}
              </div>) : <p className="restock-empty">No restock orders yet.</p>}
            </div>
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
                <h2>Quick expense entry</h2>
                <button className="icon-button" onClick={openExpenseEntry}><PlusCircle size={18} /></button>
              </div>
              <div className="quick-entry-content">
                <div className="quick-entry-field">
                  <label>Expense amount</label>
                  <input type="number" value={entryAmount} onChange={e => setEntryAmount(e.target.value)} placeholder="0.00" />
                </div>
                <div className="quick-entry-field">
                  <label>Note</label>
                  <input type="text" value={entryNote} onChange={e => setEntryNote(e.target.value)} placeholder="Optional" />
                </div>
                <button className="primary-button" onClick={() => { setEntryType('expense'); addEntry() }}>Save expense</button>
              </div>
            </section>
          )}

          <section className="entries-panel">
            <div className="entries-head">
              <div><h2>Daily entries</h2><p>Saved sales and expenses</p></div>
              {entries.length > 0 && entries.every(entry => !entry.items?.length) && <button className="clear-button" onClick={clearAllEntries}><Trash2 size={14} />Clear all</button>}
            </div>
            {entries.length ? <div className="entries-table"><div className="entries-table-head"><span>Date</span><span>Type</span><span>Note</span><span>Amount</span><span /></div>{entries.map(entry => <div className="entries-table-row" key={entry.id}><span>{new Date(entry.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span><span className={`entry-type ${entry.type}`}>{entry.items?.length ? 'bill' : entry.type}</span><span>{entry.items?.length ? `${entry.invoiceNumber} · ${entry.items.map(item => `${item.name} × ${item.quantity}`).join(', ')}` : entry.note || '—'}</span><strong>{formatMoney(entry.amount)}</strong>{entry.items?.length ? <button className="delete-entry" aria-label={`Print ${entry.invoiceNumber}`} onClick={() => printBill(entry)}><Printer size={15} /></button> : <button className="delete-entry" aria-label="Delete entry" onClick={() => deleteEntry(entry.id)}><Trash2 size={15} /></button>}</div>)}</div> : <div className="entries-empty"><p>No entries yet. Create a bill or add an expense.</p></div>}
          </section>
        </div>
      </main>

      {modal && (
        <div className="modal-backdrop" onMouseDown={() => setModal(null)}>
          <div className={`modal ${modal === 'invoice' || modal === 'product' ? 'modal-wide' : ''}`} onMouseDown={e => e.stopPropagation()}>
            <div className="modal-head">
              <div><p className="eyebrow">{modal === 'invoice' ? 'SALES' : modal === 'product' ? 'INVENTORY' : modal === 'restock-confirm' ? 'RESTOCK ORDER' : modal === 'product-delete' ? 'DELETE PRODUCT' : 'QUICK START'}</p><h2>{modal === 'upload' ? 'Upload business data' : modal === 'sql' ? 'Connect to SQL' : modal === 'quick' ? 'Add an expense' : modal === 'receipt' ? 'Scan UPI or bill' : modal === 'invoice' ? 'Create bill' : modal === 'product' ? (editingProductId === null ? 'Add product' : 'Edit product') : modal === 'restock-confirm' ? 'Place restock order?' : modal === 'product-delete' ? 'Delete this product?' : 'Starter templates'}</h2></div>
              <button className="icon-button" onClick={() => setModal(null)}><X size={18} /></button>
            </div>

            {modal === 'upload' && <><div className="drop-zone" onClick={() => fileRef.current?.click()}><Upload size={24} /><strong>Drop CSV file here</strong><span>Use columns: amount,type,note,date · CSV up to 25MB</span><input ref={fileRef} type="file" accept=".csv" onChange={e => { const file = e.target.files?.[0]; if (file) importCsv(file) }} /></div><div className="modal-tip"><CheckCircle2 size={16} />Imported rows are saved locally in this browser.</div></>}

            {modal === 'sql' && <><div className="form-grid"><label>Connection name<input defaultValue="Main store database" /></label><label>Database type<select defaultValue="PostgreSQL"><option>PostgreSQL</option><option>MySQL</option><option>SQL Server</option></select></label><label>Host<input placeholder="database.example.com" /></label><label>Database<input placeholder="business_store" /></label></div><button className="primary-button modal-submit" onClick={() => { setModal(null); showToast('Connection test successful') }}>Test connection</button></>}

            {modal === 'quick' && <div className="quick-modal"><div className="form-grid"><label>Expense amount<input type="number" value={entryAmount} onChange={event => setEntryAmount(event.target.value)} placeholder="e.g. 600" /></label><label>What was it for?<input value={entryNote} onChange={event => setEntryNote(event.target.value)} placeholder="e.g. rent / petrol" /></label></div><button className="primary-button modal-submit" onClick={() => { setEntryType('expense'); addEntry() }}>Save expense</button></div>}

            {modal === 'product' && <form className="product-form" onSubmit={addProduct}>
              <div className="form-grid">
                <label>Product name<input autoFocus required value={productName} onChange={event => setProductName(event.target.value)} placeholder="e.g. T-shirt" /></label>
                <label>Unit selling price (₹)<input type="number" min="0.01" step="0.01" required value={productPrice} onChange={event => setProductPrice(event.target.value)} placeholder="e.g. 600" /></label>
                <label>Opening quantity<input type="number" min="0" step="1" required value={productQuantity} onChange={event => setProductQuantity(event.target.value)} placeholder="e.g. 25" /></label>
                <label>Reorder when stock is at<input type="number" min="0" step="1" required value={productReorderLevel} onChange={event => setProductReorderLevel(event.target.value)} placeholder="e.g. 5" /></label>
                <label>Restock up to<input type="number" min="1" step="1" required value={productRestockTo} onChange={event => setProductRestockTo(event.target.value)} placeholder="e.g. 20" /></label>
              </div>
              <p className="product-form-help">When a bill brings stock to the reorder level, a restock draft is created. It is not sent to a supplier automatically.</p>
              <button className="primary-button modal-submit" type="submit">{editingProductId === null ? 'Save product' : 'Update product'}</button>
            </form>}

            {modal === 'restock-confirm' && <div className="confirmation-content">
              {(() => {
                const order = restockOrders.find(item => item.id === confirmRestockId)
                return order
                  ? <><p><strong>{order.productName}</strong>: enter the order quantity and supplier total amount. Confirming will record the amount as an expense.</p><div className="restock-cost-fields"><label htmlFor="restock-quantity">Quantity<input id="restock-quantity" type="number" min="1" step="1" value={restockQuantity} onChange={event => setRestockQuantity(event.target.value)} /></label><label htmlFor="restock-supplier-amount">Supplier amount (₹ total)<input id="restock-supplier-amount" type="number" min="0.01" step="0.01" value={restockSupplierAmount} onChange={event => setRestockSupplierAmount(event.target.value)} placeholder="e.g. 5000" /></label></div></>
                  : <p>This restock order is no longer available.</p>
              })()}
              <div className="confirmation-actions"><button className="secondary-button" onClick={() => { setModal(null); setConfirmRestockId(null) }}>Cancel</button><button className="primary-button" onClick={() => confirmRestockId !== null && markRestockOrdered(confirmRestockId)}>Yes, place order</button></div>
            </div>}

            {modal === 'product-delete' && <div className="confirmation-content">
              {(() => {
                const product = products.find(item => item.id === confirmProductId)
                return <p>Are you sure you want to delete <strong>{product?.name || 'this product'}</strong>? Existing bills will remain unchanged.</p>
              })()}
              <div className="confirmation-actions"><button className="secondary-button" onClick={() => { setModal(null); setConfirmProductId(null) }}>Cancel</button><button className="danger-button" onClick={deleteProduct}>Delete product</button></div>
            </div>}

            {modal === 'invoice' && <div className="invoice-form">
              {products.length ? <>
                <div className="invoice-add-line">
                  <label>Product<select value={billProductId} onChange={event => {
                    const id = event.target.value
                    setBillProductId(id)
                    const product = products.find(item => item.id === Number(id))
                    setBillUnitPrice(product ? String(product.unitPrice) : '')
                  }}><option value="">Choose a product</option>{products.map(product => <option key={product.id} value={product.id} disabled={product.quantity <= 0}>{product.name} · {product.quantity} available</option>)}</select></label>
                  <label>Quantity<input type="number" min="1" step="1" value={billQuantity} onChange={event => setBillQuantity(event.target.value)} /></label>
                  <label>Unit price (₹)<input type="number" min="0.01" step="0.01" value={billUnitPrice} onChange={event => setBillUnitPrice(event.target.value)} /></label>
                  <button className="secondary-button" onClick={addBillLine}>Add item</button>
                </div>
                {billLines.length ? <div className="bill-lines">
                  {billLines.map((line, index) => <div className="bill-line" key={`${line.productId}-${index}`}><span>{line.name}</span><span>{line.quantity} × {formatMoney(line.unitPrice)}</span><strong>{formatMoney(line.quantity * line.unitPrice)}</strong><button className="delete-entry" aria-label={`Remove ${line.name}`} onClick={() => setBillLines(previous => previous.filter((_, lineIndex) => lineIndex !== index))}><X size={15} /></button></div>)}
                  <div className="bill-total"><span>Bill total</span><strong>{formatMoney(billLines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0))}</strong></div>
                </div> : <div className="entries-empty"><p>Add products to this bill. Stock updates when you save it.</p></div>}
                <button className="primary-button modal-submit" disabled={!billLines.length} onClick={completeBill}>Save bill & update stock</button>
              </> : <div className="entries-empty"><p>Add a product and opening stock before creating a bill.</p><button className="primary-button" onClick={openAddProduct}><PlusCircle size={16} />Add product</button></div>}
            </div>}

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
