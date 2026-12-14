 import { useState, useEffect } from 'react'

import './App.css'

const safeStorageGet = (key) => {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch (error) {
    console.warn('SMARTBIZ could not read browser storage:', error)
    return null
  }
}

const safeStorageSet = (key, value) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, value)
  } catch (error) {
    console.warn('SMARTBIZ could not save browser storage:', error)
  }
}

function App() {

  const [activePage, setActivePage] = useState('Dashboard')

  const [showProductForm, setShowProductForm] = useState(false)

  const [products, setProducts] = useState([])

  useEffect(() => {

  fetch('http://127.0.0.1:8000/api/products/')

    .then(response => response.json())

    .then(data => setProducts(data))

    .catch(error => console.error('Error fetching products:', error))

}, [])

  const [productName, setProductName] = useState('')

  const [category, setCategory] = useState('')

  const [buyingPrice, setBuyingPrice] = useState('')

  const [sellingPrice, setSellingPrice] = useState('')

  const [quantity, setQuantity] = useState('')

  const [customers, setCustomers] = useState([])

  const [customerName, setCustomerName] = useState('')

  const [customerPhone, setCustomerPhone] = useState('')

  const [customerEmail, setCustomerEmail] = useState('')

  const [customerLocation, setCustomerLocation] = useState('')

  const [showCustomerForm, setShowCustomerForm] = useState(false)

  useEffect(() => {

  fetch('http://127.0.0.1:8000/api/customers/')

    .then(response => response.json())

    .then(data => setCustomers(data))

    .catch(error => console.error('Error fetching customers:', error))

}, [])

  const [suppliers, setSuppliers] = useState([])

  const [supplierName, setSupplierName] = useState('')

  const [companyName, setCompanyName] = useState('')

  const [supplierPhone, setSupplierPhone] = useState('')

  const [supplierEmail, setSupplierEmail] = useState('')

  const [supplierLocation, setSupplierLocation] = useState('')

  const [showSupplierForm, setShowSupplierForm] = useState(false)

  useEffect(() => {

  fetch('http://127.0.0.1:8000/api/suppliers/')

    .then(response => response.json())

    .then(data => setSuppliers(data))

    .catch(error => console.error('Error fetching suppliers:', error))

}, [])

  const [expenses, setExpenses] = useState([])

  const [expenseName, setExpenseName] = useState('')

  const [expenseCategory, setExpenseCategory] = useState('')

  const [expenseAmount, setExpenseAmount] = useState('')

  const [expenseDate, setExpenseDate] = useState('')

  const [expenseDescription, setExpenseDescription] = useState('')

  const [showExpenseForm, setShowExpenseForm] = useState(false)

  useEffect(() => {

  fetch('http://127.0.0.1:8000/api/expenses/')

    .then(response => {

      if (!response.ok) {

        throw new Error('Failed to fetch expenses')

      }

      return response.json()

    })

    .then(data => {

      const formattedExpenses = data.map(expense => ({

        ...expense,

        amount: Number(expense.amount)

      }))



      setExpenses(formattedExpenses)

    })

    .catch(error => console.error('Error fetching expenses:', error))

}, [])

  const [showSalesForm, setShowSalesForm] = useState(false)

  const [sales, setSales] = useState([])

  const [selectedProduct, setSelectedProduct] = useState('')

  const [saleQuantity, setSaleQuantity] = useState('')

  const [saleDate, setSaleDate] = useState('')

  const [customerForSale, setCustomerForSale] = useState('')

  const defaultBusinessProfile = {
    name: 'SMARTBIZ Demo Store',
    type: 'General Retail',
    phone: '+254 700 000 000',
    email: 'info@smartbiz.com',
    location: 'Kenya'
  }

  const [businessProfile, setBusinessProfile] = useState(() => {
    try {
      return JSON.parse(safeStorageGet('smartbizBusinessProfile')) || defaultBusinessProfile
    } catch {
      return defaultBusinessProfile
    }
  })
  const [profileSaved, setProfileSaved] = useState(false)
  const [adminUsername, setAdminUsername] = useState(() => safeStorageGet('smartbizAdminUsername') || 'Admin')
  const [lowStockThreshold, setLowStockThreshold] = useState(() => Number(safeStorageGet('smartbizLowStockThreshold') || 5))

  const [mpesaPhone, setMpesaPhone] = useState('')
  const [mpesaAmount, setMpesaAmount] = useState('')
  const [mpesaReference, setMpesaReference] = useState('SMARTBIZ')
  const [mpesaDescription, setMpesaDescription] = useState('SMARTBIZ payment')
  const [mpesaLoading, setMpesaLoading] = useState(false)
  const [mpesaMessage, setMpesaMessage] = useState('')
  const [mpesaCheckoutRequestId, setMpesaCheckoutRequestId] = useState('')
  const [mpesaPaymentStatus, setMpesaPaymentStatus] = useState('')

  useEffect(() => {
    safeStorageSet('smartbizBusinessProfile', JSON.stringify(businessProfile))
  }, [businessProfile])

  useEffect(() => {
    safeStorageSet('smartbizAdminUsername', adminUsername)
  }, [adminUsername])

  useEffect(() => {
    safeStorageSet('smartbizLowStockThreshold', String(lowStockThreshold))
  }, [lowStockThreshold])


  useEffect(() => {

  const loadSales = async () => {

    try {

      const [salesResponse, productsResponse] = await Promise.all([

        fetch('http://127.0.0.1:8000/api/sales/'),

        fetch('http://127.0.0.1:8000/api/products/')

      ])



      if (!salesResponse.ok || !productsResponse.ok) {

        throw new Error('Failed to fetch sales data')

      }



      const salesData = await salesResponse.json()

      const productsData = await productsResponse.json()



      const formattedSales = salesData.map(sale => {

        const soldProduct = productsData.find(

          product => product.id === sale.product

        )



        return {

          id: sale.id,

          productName: soldProduct ? soldProduct.name : `Product #${sale.product}`,

          quantity: Number(sale.quantity),

          unitPrice: Number(sale.unit_price),

          totalAmount: Number(sale.total_amount),

          customer: sale.customer,

          date: sale.date

        }

      })



      setSales(formattedSales)



    } catch (error) {

      console.error('Error fetching sales:', error)

    }

  }



  loadSales()

}, [])



 const handleSaveProduct = async () => {

  if (

    !productName.trim() ||

    !category.trim() ||

    buyingPrice === '' ||

    sellingPrice === '' ||

    quantity === ''

  ) {

    alert('Please fill in all product fields.')

    return

  }



  const newProduct = {

    name: productName.trim(),

    category: category.trim(),

    buying_price: Number(buyingPrice),

    selling_price: Number(sellingPrice),

    quantity: Number(quantity)

  }



  try {

    const response = await fetch('http://127.0.0.1:8000/api/products/', {

      method: 'POST',

      headers: {

        'Content-Type': 'application/json'

      },

      body: JSON.stringify(newProduct)

    })



    if (!response.ok) {

      const errorData = await response.json()

      console.error('Django error:', errorData)

      alert('Could not save product. Please check the details.')

      return

    }



    const savedProduct = await response.json()



    setProducts(previousProducts => [...previousProducts, savedProduct])



    // Clear form fields

    setProductName('')

    setCategory('')

    setBuyingPrice('')

    setSellingPrice('')

    setQuantity('')



    // Close product form

    setShowProductForm(false)



    console.log('Product saved:', savedProduct)



    alert('Product saved successfully!')



  } catch (error) {

    console.error('Error saving product:', error)

    alert('Could not connect to the server. Please try again.')

  }

}

const handleSaveCustomer = async () => {

  if (!customerName.trim() || !customerPhone.trim()) {

    alert('Please enter customer name and phone number.')

    return

  }



  const newCustomer = {

    name: customerName.trim(),

    phone: customerPhone.trim(),

    email: customerEmail.trim(),

    location: customerLocation.trim()

  }



  try {

    const response = await fetch('http://127.0.0.1:8000/api/customers/', {

      method: 'POST',

      headers: {

        'Content-Type': 'application/json'

      },

      body: JSON.stringify(newCustomer)

    })



    if (!response.ok) {

      const errorData = await response.json()

      console.error('Django error:', errorData)

      alert('Could not save customer. Please check the details.')

      return

    }



    const savedCustomer = await response.json()



    setCustomers(previousCustomers => [...previousCustomers, savedCustomer])



    setCustomerName('')

    setCustomerPhone('')

    setCustomerEmail('')

    setCustomerLocation('')



    setShowCustomerForm(false)



    alert('Customer saved successfully!')



  } catch (error) {

    console.error('Error saving customer:', error)

    alert('Could not connect to the server. Please try again.')

  }

}

const handleSaveSupplier = async () => {

  if (!supplierName.trim() || !supplierPhone.trim()) {

    alert('Please enter supplier name and phone number.')

    return

  }



  const newSupplier = {

    name: supplierName.trim(),

    company: companyName.trim(),

    phone: supplierPhone.trim(),

    email: supplierEmail.trim(),

    location: supplierLocation.trim()

  }



  try {

    const response = await fetch('http://127.0.0.1:8000/api/suppliers/', {

      method: 'POST',

      headers: {

        'Content-Type': 'application/json'

      },

      body: JSON.stringify(newSupplier)

    })



    if (!response.ok) {

      const errorData = await response.json()

      console.error('Django error:', errorData)

      alert('Could not save supplier. Please check the details.')

      return

    }



    const savedSupplier = await response.json()



    setSuppliers(previousSuppliers => [...previousSuppliers, savedSupplier])



    setSupplierName('')

    setCompanyName('')

    setSupplierPhone('')

    setSupplierEmail('')

    setSupplierLocation('')



    setShowSupplierForm(false)



    alert('Supplier saved successfully!')



  } catch (error) {

    console.error('Error saving supplier:', error)

    alert('Could not connect to the server. Please try again.')

  }

}

const handleSaveExpense = async () => {
  if (!expenseName.trim() || !expenseCategory.trim() || expenseAmount === '' || !expenseDate) {
    alert('Please fill in all required expense fields.')
    return
  }

  const newExpense = {
    name: expenseName.trim(),
    category: expenseCategory,
    amount: Number(expenseAmount),
    date: expenseDate,
    description: expenseDescription.trim()
  }

  try {
    const response = await fetch('http://127.0.0.1:8000/api/expenses/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newExpense)
    })

    const savedExpense = await response.json()
    if (!response.ok) {
      console.error('Django expense error:', savedExpense)
      alert('Could not save expense. Please check the details.')
      return
    }

    setExpenses(previous => [...previous, { ...savedExpense, amount: Number(savedExpense.amount) }])
    setExpenseName('')
    setExpenseCategory('')
    setExpenseAmount('')
    setExpenseDate('')
    setExpenseDescription('')
    setShowExpenseForm(false)
    alert('Expense saved successfully!')
  } catch (error) {
    console.error('Error saving expense:', error)
    alert('Could not connect to the server. Please try again.')
  }
}

const handleSaveBusinessProfile = () => {
  safeStorageSet('smartbizBusinessProfile', JSON.stringify(businessProfile))
  setProfileSaved(true)
  window.setTimeout(() => setProfileSaved(false), 2500)
}

const handleMpesaPush = async () => {
  const normalizedPhone = mpesaPhone.trim().replace(/[+\s-]/g, '')
  const phone = normalizedPhone.startsWith('0') ? `254${normalizedPhone.slice(1)}` : normalizedPhone
  const amount = Number(mpesaAmount)

  if (!/^254(7|1)\d{8}$/.test(phone)) {
    alert('Enter a valid Kenyan phone number, for example 0712345678 or 254712345678.')
    return
  }
  if (!Number.isInteger(amount) || amount < 1) {
    alert('Enter a whole-number amount of at least KSh 1.')
    return
  }

  setMpesaLoading(true)
  setMpesaMessage('Sending M-Pesa STK Push request...')
  setMpesaPaymentStatus('PENDING')
  setMpesaCheckoutRequestId('')

  try {
    const response = await fetch('http://127.0.0.1:8000/api/mpesa/stk-push/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone_number: phone,
        amount,
        account_reference: mpesaReference.trim() || 'SMARTBIZ',
        transaction_desc: mpesaDescription.trim() || 'SMARTBIZ payment'
      })
    })
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || data.ResponseDescription || data.detail || 'M-Pesa request failed.')
    }

    const checkoutId = data.CheckoutRequestID || data.checkout_request_id || ''
    setMpesaCheckoutRequestId(checkoutId)
    setMpesaMessage(data.CustomerMessage || data.ResponseDescription || 'STK Push request accepted. Check the phone and complete the sandbox prompt.')
    setMpesaPaymentStatus('PENDING')
  } catch (error) {
    console.error('M-Pesa STK Push error:', error)
    setMpesaPaymentStatus('FAILED')
    setMpesaMessage(error.message || 'Could not connect to the M-Pesa service.')
  } finally {
    setMpesaLoading(false)
  }
}

const handleCheckMpesaStatus = async () => {
  if (!mpesaCheckoutRequestId) return
  try {
    const response = await fetch(`http://127.0.0.1:8000/api/mpesa/status/${encodeURIComponent(mpesaCheckoutRequestId)}/`)
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Could not retrieve payment status.')
    setMpesaPaymentStatus(data.status || 'PENDING')
    setMpesaMessage(data.result_description || data.message || `Payment status: ${data.status || 'PENDING'}`)
  } catch (error) {
    console.error('M-Pesa status error:', error)
    setMpesaMessage(error.message || 'Could not retrieve payment status.')
  }
}

const handleSaveSale = async () => {

  if (!selectedProduct || !saleQuantity || !saleDate) {

    alert('Please fill in all required sale fields.')

    return

  }



  const quantitySold = Number(saleQuantity)



  if (!Number.isInteger(quantitySold) || quantitySold <= 0) {

    alert('Please enter a valid quantity.')

    return

  }



  const product = products.find(

    item => String(item.id) === selectedProduct

  )



  if (!product) {

    alert('Product not found.')

    return

  }



  if (quantitySold > Number(product.quantity)) {

    alert('Insufficient stock available.')

    return

  }



  const newSale = {

    product: Number(selectedProduct),

    quantity: quantitySold,

    customer: customerForSale,

    date: saleDate

  }



  try {

    const response = await fetch('http://127.0.0.1:8000/api/sales/', {

      method: 'POST',

      headers: {

        'Content-Type': 'application/json'

      },

      body: JSON.stringify(newSale)

    })



    const savedSale = await response.json()



    if (!response.ok) {

      console.error('Django error:', savedSale)

      alert('Could not save sale. Please check the details.')

      return

    }



    setSales(previousSales => [

      ...previousSales,

      {

        id: savedSale.id,

        productName: product.name,

        quantity: Number(savedSale.quantity),

        unitPrice: Number(savedSale.unit_price),

        totalAmount: Number(savedSale.total_amount),

        customer: savedSale.customer,

        date: savedSale.date

      }

    ])



    // Refresh products to get updated stock

    const productsResponse = await fetch(

      'http://127.0.0.1:8000/api/products/'

    )



    if (productsResponse.ok) {

      const updatedProducts = await productsResponse.json()

      setProducts(updatedProducts)

    }



    // Clear form fields

    setSelectedProduct('')

    setSaleQuantity('')

    setSaleDate('')

    setCustomerForSale('')



    setShowSalesForm(false)



    alert('Sale recorded successfully!')



  } catch (error) {

    console.error('Error saving sale:', error)

    alert('Could not connect to the server. Please try again.')

  }

}











  return (

    <div className="app-container">



      {/* SIDEBAR */}

      <aside className="sidebar">



        <div className="logo">

          <h2>SMARTBIZ</h2>

          <p>Business Management</p>

        </div>



        <nav>

          <p className="menu-title">MAIN MENU</p>



          {['Dashboard', 'Products', 'Inventory', 'Sales', 'Customers', 'Suppliers', 'Expenses', 'Reports', 'M-Pesa'].map((page) => (

            <a

              key={page}

              href="#"

              className={activePage === page ? 'active' : ''}

              onClick={(e) => {

                e.preventDefault()

                setActivePage(page)

              }}

            >

              {page}

            </a>

          ))}



          <p className="menu-title">SETTINGS</p>



          {['Business Profile', 'Settings'].map((page) => (

            <a

              key={page}

              href="#"

              className={activePage === page ? 'active' : ''}

              onClick={(e) => {

                e.preventDefault()

                setActivePage(page)

              }}

            >

              {page}

            </a>

          ))}

        </nav>



        <div className="sidebar-footer">

          <p>SMARTBIZ V1.0</p>

        </div>



      </aside>



      {/* MAIN CONTENT */}

      <main className="main-content">



        {/* TOP BAR */}

        <header className="topbar">

          <div>

            <h2>{activePage}</h2>

            <p>Welcome to {businessProfile.name || 'SMARTBIZ'}</p>

          </div>



          <div className="user-profile">

            <span>{adminUsername}</span>

            <div className="user-avatar">{(adminUsername.trim()[0] || 'A').toUpperCase()}</div>

          </div>

        </header>



        {/* DASHBOARD CONTENT */}

        {activePage === 'Dashboard' && (

          <section className="dashboard-content">



            <div className="welcome-section">

              <h1>Business Overview</h1>

              <p>Here is what is happening with your business today.</p>

            </div>



            {/* SUMMARY CARDS */}

<div className="summary-cards">



  <div className="summary-card">

    <p>Total Sales</p>

    <h2>

  KSh {sales.reduce((total, sale) => total + sale.totalAmount, 0).toLocaleString()}

</h2>

    <span>All recorded transactions</span>

  </div>



  <div className="summary-card">

    <p>Total Products</p>

    <h2>{products.length}</h2>

    <span>Products registered</span>

  </div>



  <div className="summary-card">

    <p>Total Customers</p>

    <h2>{customers.length}</h2>

    <span>Registered customers</span>

  </div>

  <div className="summary-card">

  <p>Total Expenses</p>

  <h2>

    KSh {expenses.reduce((total, expense) => total + expense.amount, 0).toLocaleString()}

  </h2>

  <span>Total business expenses</span>

</div>



  <div className="summary-card">

    <p>Low Stock Items</p>

    <h2>

  {products.filter(product => Number(product.quantity) <= lowStockThreshold).length}

</h2>

    <span>Items requiring attention</span>

  </div>



</div>



            {/* LOWER DASHBOARD */}

            <div className="dashboard-panels">



              <div className="dashboard-panel">
                <h3>Sales Overview</h3>
                <p>Total transactions: {sales.length}</p>
                <p>Average sale: KSh {sales.length ? Math.round(sales.reduce((sum, sale) => sum + Number(sale.totalAmount || 0), 0) / sales.length).toLocaleString() : '0'}</p>
              </div>



              <div className="dashboard-panel">
                <h3>Recent Transactions</h3>
                {sales.length === 0 ? <p>No transactions available yet.</p> : (
                  <div className="table-responsive">
                    <table>
                      <thead><tr><th>Product</th><th>Total</th><th>Date</th></tr></thead>
                      <tbody>
                        {[...sales].slice(-5).reverse().map(sale => (
                          <tr key={sale.id}><td>{sale.productName}</td><td>KSh {Number(sale.totalAmount).toLocaleString()}</td><td>{sale.date}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>



            </div>



          </section>

        )}



        {/* PRODUCTS CONTENT */}

        {activePage === 'Products' && (

          <section className="dashboard-content">



            <div className="welcome-section">

              <h1>Products Management</h1>

              <p>Manage all products registered in your business.</p>



              <button

                className="add-product-btn"

                onClick={() => setShowProductForm(true)}

              >

                + Add New Product

              </button>

            </div>



            {/* ADD PRODUCT FORM */}

            {showProductForm && (

              <div className="dashboard-panels">

                <div className="panel">

                  <h2>Add New Product</h2>



                  <form className="product-form">

                    <label>Product Name</label>

                    <input

  type="text"

  placeholder="Enter product name"

  value={productName}

  onChange={(e) => setProductName(e.target.value)}

/>



                    <label>Category</label>

                    <input

  type="text"

  placeholder="Enter category"

  value={category}

  onChange={(e) => setCategory(e.target.value)}

/>



                    <label>Buying Price (KSh)</label>

                    <input

  type="number"

  placeholder="Enter buying price"

  value={buyingPrice}

  onChange={(e) => setBuyingPrice(e.target.value)}

/>



                    <label>Selling Price (KSh)</label>

                    <input

  type="number"

  placeholder="Enter selling price"

  value={sellingPrice}

  onChange={(e) => setSellingPrice(e.target.value)}

/>



                    <label>Quantity in Stock</label>

                    <input

  type="number"

  placeholder="Enter quantity"

  value={quantity}

  onChange={(e) => setQuantity(e.target.value)}

/>



                    <button type="button" onClick={handleSaveProduct}>

  Save Product

</button>



                    <button

                      type="button"

                      onClick={() => setShowProductForm(false)}

                    >

                      Cancel

                    </button>

                  </form>

                </div>

              </div>

            )}



            {/* PRODUCTS LIST */}

<div className="dashboard-panels">

  <div className="panel">

    <h2>Products List</h2>



    <table>

      <thead>

        <tr>

          <th>Product Name</th>

          <th>Category</th>

          <th>Buying Price</th>

          <th>Selling Price</th>

          <th>Quantity</th>

        </tr>

      </thead>



      <tbody>

        {products.map((product) => (

          <tr key={product.id}>

            <td>{product.name}</td>

            <td>{product.category}</td>

            <td>KSh {Number(product.buying_price || 0).toLocaleString()}</td>

            <td>KSh {Number(product.selling_price || 0).toLocaleString()}</td>

            <td>{product.quantity}</td>

          </tr>

        ))}

      </tbody>

    </table>



  </div>

</div>



                    </section>

        )}



        {/* CUSTOMERS CONTENT */}

        {activePage === 'Customers' && (

  <section className="dashboard-content">



    <div className="welcome-section">

      <h1>Customers Management</h1>

      <p>Manage all customers registered in your business.</p>



      <button

        className="add-product-btn"

        onClick={() => setShowCustomerForm(true)}

      >

        + Add New Customer

      </button>

    </div>

        {/* ADD CUSTOMER FORM */}

    {showCustomerForm && (

      <div className="dashboard-panels">

        <div className="panel">

          <h2>Add New Customer</h2>



          <form className="product-form">

            <label>Customer Name</label>

            <input

              type="text"

              placeholder="Enter customer name"

              value={customerName}

              onChange={(e) => setCustomerName(e.target.value)}

            />



            <label>Phone Number</label>

            <input

              type="text"

              placeholder="Enter phone number"

              value={customerPhone}

              onChange={(e) => setCustomerPhone(e.target.value)}

            />



            <label>Email Address</label>

            <input

              type="email"

              placeholder="Enter email address"

              value={customerEmail}

              onChange={(e) => setCustomerEmail(e.target.value)}

            />



            <label>Location</label>

            <input

              type="text"

              placeholder="Enter customer location"

              value={customerLocation}

              onChange={(e) => setCustomerLocation(e.target.value)}

            />



            <button type="button" onClick={handleSaveCustomer}>

              Save Customer

            </button>



            <button

              type="button"

              onClick={() => setShowCustomerForm(false)}

            >

              Cancel

            </button>

          </form>

        </div>

      </div>

    )}

        {/* CUSTOMERS LIST */}

    <div className="dashboard-panels">

      <div className="panel">

        <h2>Customers List</h2>



        <table>

          <thead>

            <tr>

              <th>Customer Name</th>

              <th>Phone Number</th>

              <th>Email Address</th>

              <th>Location</th>

            </tr>

          </thead>



          <tbody>

            {customers.map((customer) => (

              <tr key={customer.id}>

                <td>{customer.name}</td>

                <td>{customer.phone}</td>

                <td>{customer.email}</td>

                <td>{customer.location}</td>

              </tr>

            ))}

          </tbody>

        </table>



      </div>

    </div>



  </section>

)}



        {/* INVENTORY CONTENT */}

        {activePage === 'Inventory' && (

          <section className="dashboard-content">



            <div className="welcome-section">

              <h1>Inventory Management</h1>

              <p>Monitor your available stock and product levels.</p>

            </div>



            <div className="dashboard-panels">

              <div className="panel">

                <h2>Inventory List</h2>



                <table>

                  <thead>

                    <tr>

                      <th>Product Name</th>

                      <th>Category</th>

                      <th>Available Stock</th>

                      <th>Stock Status</th>

                    </tr>

                  </thead>



                  <tbody>

                    {products.map((product) => (

                      <tr key={product.id}>

                        <td>{product.name}</td>

                        <td>{product.category}</td>

                        <td>{product.quantity}</td>

                        <td>

                          {product.quantity === 0

                            ? 'Out of Stock'

                            : Number(product.quantity) <= lowStockThreshold

                            ? 'Low Stock'

                            : 'In Stock'}

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>



              </div>

            </div>



          </section>

        )}

         {/* SUPPLIERS CONTENT */}

         {activePage === 'Suppliers' && (

  <section className="dashboard-content">



    <div className="welcome-section">

      <h1>Suppliers Management</h1>

      <p>Manage all suppliers registered in your business.</p>



      <button

        className="add-product-btn"

        onClick={() => setShowSupplierForm(true)}

      >

        + Add New Supplier

      </button>

    </div>

        {/* ADD SUPPLIER FORM */}

    {showSupplierForm && (

      <div className="dashboard-panels">

        <div className="panel">

          <h2>Add New Supplier</h2>



          <form className="product-form">



            <label>Supplier Name</label>

            <input

              type="text"

              placeholder="Enter supplier name"

              value={supplierName}

              onChange={(e) => setSupplierName(e.target.value)}

            />



            <label>Company Name</label>

            <input

              type="text"

              placeholder="Enter company name"

              value={companyName}

              onChange={(e) => setCompanyName(e.target.value)}

            />



            <label>Phone Number</label>

            <input

              type="text"

              placeholder="Enter phone number"

              value={supplierPhone}

              onChange={(e) => setSupplierPhone(e.target.value)}

            />



            <label>Email Address</label>

            <input

              type="email"

              placeholder="Enter email address"

              value={supplierEmail}

              onChange={(e) => setSupplierEmail(e.target.value)}

            />



            <label>Location</label>

            <input

              type="text"

              placeholder="Enter supplier location"

              value={supplierLocation}

              onChange={(e) => setSupplierLocation(e.target.value)}

            />



            <button type="button" onClick={handleSaveSupplier}>

              Save Supplier

            </button>



            <button

              type="button"

              onClick={() => setShowSupplierForm(false)}

            >

              Cancel

            </button>



          </form>

        </div>

      </div>

    )}

        {/* SUPPLIERS LIST */}

    <div className="dashboard-panels">

      <div className="panel">

        <h2>Suppliers List</h2>



        <table>

          <thead>

            <tr>

              <th>Supplier Name</th>

              <th>Company Name</th>

              <th>Phone Number</th>

              <th>Email Address</th>

              <th>Location</th>

            </tr>

          </thead>



          <tbody>

            {suppliers.map((supplier) => (

              <tr key={supplier.id}>

                <td>{supplier.name}</td>

                <td>{supplier.company}</td>

                <td>{supplier.phone}</td>

                <td>{supplier.email}</td>

                <td>{supplier.location}</td>

              </tr>

            ))}

          </tbody>

        </table>



      </div>

    </div>



  </section>

)}

        {/* EXPENSES CONTENT */}

        {activePage === 'Expenses' && (

  <section className="dashboard-content">



    <div className="welcome-section">

      <h1>Expenses Management</h1>

      <p>Track and manage all your business expenses.</p>



      <button

        className="add-product-btn"

        onClick={() => setShowExpenseForm(true)}

      >

        + Add New Expense

      </button>

    </div>

        {/* ADD EXPENSE FORM */}

    {showExpenseForm && (

      <div className="dashboard-panels">

        <div className="panel">

          <h2>Add New Expense</h2>



          <form className="product-form">



            <label>Expense Name</label>

            <input

              type="text"

              placeholder="Enter expense name"

              value={expenseName}

              onChange={(e) => setExpenseName(e.target.value)}

            />



            <label>Expense Category</label>

            <select

              value={expenseCategory}

              onChange={(e) => setExpenseCategory(e.target.value)}

            >

              <option value="">Select Category</option>

              <option value="Rent">Rent</option>

              <option value="Electricity">Electricity</option>

              <option value="Transport">Transport</option>

              <option value="Salaries">Salaries</option>

              <option value="Internet">Internet</option>

              <option value="Other">Other</option>

            </select>



            <label>Amount (KSh)</label>

            <input

              type="number"

              placeholder="Enter amount"

              value={expenseAmount}

              onChange={(e) => setExpenseAmount(e.target.value)}

            />



            <label>Expense Date</label>

            <input

              type="date"

              value={expenseDate}

              onChange={(e) => setExpenseDate(e.target.value)}

            />



            <label>Description (Optional)</label>

            <textarea

              placeholder="Enter expense description"

              value={expenseDescription}

              onChange={(e) => setExpenseDescription(e.target.value)}

            />



            <button type="button" onClick={handleSaveExpense}>

              Save Expense

            </button>



            <button

              type="button"

              onClick={() => setShowExpenseForm(false)}

            >

              Cancel

            </button>



          </form>

        </div>

      </div>

    )}

        {/* EXPENSES LIST */}

    <div className="dashboard-panels">

      <div className="panel">

        <h2>Expenses List</h2>



        <table>

          <thead>

            <tr>

              <th>Expense Name</th>

              <th>Category</th>

              <th>Amount</th>

              <th>Date</th>

              <th>Description</th>

            </tr>

          </thead>



          <tbody>

            {expenses.map((expense) => (

              <tr key={expense.id}>

                <td>{expense.name}</td>

                <td>{expense.category}</td>

                <td>KSh {expense.amount.toLocaleString()}</td>

                <td>{expense.date}</td>

                <td>{expense.description || '-'}</td>

              </tr>

            ))}

          </tbody>

        </table>



      </div>

    </div>



  </section>

)}

{/* SALES CONTENT */}

{activePage === 'Sales' && (

  <section className="dashboard-content">

    <div className="welcome-section">

  <h1>Sales Management</h1>

  <p>Record and manage all business sales.</p>



  <button

    className="add-product-btn"

    onClick={() => setShowSalesForm(true)}

  >

    + Record New Sale

  </button>

</div>

{/* ADD SALES FORM */}

{showSalesForm && (

  <div className="dashboard-panels">

    <div className="panel">

      <h2>Record New Sale</h2>



      <form className="product-form">



        <label>Select Product</label>

        <select

          value={selectedProduct}

          onChange={(e) => setSelectedProduct(e.target.value)}

        >

          <option value="">Choose Product</option>

          {products.map((product) => (

            <option key={product.id} value={String(product.id)}>

              {product.name} - Stock: {product.quantity}

            </option>

          ))}

        </select>



        <label>Quantity Sold</label>

        <input

          type="number"

          placeholder="Enter quantity"

          value={saleQuantity}

          onChange={(e) => setSaleQuantity(e.target.value)}

        />



        <label>Sale Date</label>

        <input

          type="date"

          value={saleDate}

          onChange={(e) => setSaleDate(e.target.value)}

        />



        <label>Customer (Optional)</label>

        <select

          value={customerForSale}

          onChange={(e) => setCustomerForSale(e.target.value)}

        >

          <option value="">Walk-in Customer</option>

          {customers.map((customer) => (

            <option key={customer.id} value={customer.name}>

              {customer.name}

            </option>

          ))}

        </select>



        <button type="button" onClick={handleSaveSale}>

          Save Sale

        </button>



        <button

          type="button"

          onClick={() => setShowSalesForm(false)}

        >

          Cancel

        </button>



      </form>

    </div>

  </div>

)}

{/* SALES LIST */}

<div className="dashboard-panels">

  <div className="panel">

    <h2>Sales Records</h2>



    <table>

      <thead>

        <tr>

          <th>Product</th>

          <th>Quantity</th>

          <th>Unit Price</th>

          <th>Total Amount</th>

          <th>Customer</th>

          <th>Date</th>

        </tr>

      </thead>



      <tbody>

        {sales.map((sale) => (

          <tr key={sale.id}>

            <td>{sale.productName}</td>

            <td>{sale.quantity}</td>

            <td>KSh {sale.unitPrice.toLocaleString()}</td>

            <td>KSh {sale.totalAmount.toLocaleString()}</td>

            <td>{sale.customer || 'Walk-in Customer'}</td>

            <td>{sale.date}</td>

          </tr>

        ))}

      </tbody>

    </table>



  </div>

</div>







  </section>

)}

        {/* M-PESA CONTENT */}
        {activePage === 'M-Pesa' && (
          <section className="dashboard-content">
            <div className="welcome-section">
              <h1>M-Pesa Payments</h1>
              <p>Request an M-Pesa STK Push using the Daraja sandbox backend.</p>
            </div>
            <div className="dashboard-panels">
              <div className="panel">
                <h2>Send STK Push</h2>
                <form className="product-form" onSubmit={event => { event.preventDefault(); handleMpesaPush() }}>
                  <label>Customer Phone Number</label>
                  <input type="tel" placeholder="0712345678 or 254712345678" value={mpesaPhone} onChange={event => setMpesaPhone(event.target.value)} required />
                  <label>Amount (KSh)</label>
                  <input type="number" min="1" step="1" placeholder="Enter amount" value={mpesaAmount} onChange={event => setMpesaAmount(event.target.value)} required />
                  <label>Account Reference</label>
                  <input type="text" maxLength="12" value={mpesaReference} onChange={event => setMpesaReference(event.target.value)} />
                  <label>Transaction Description</label>
                  <input type="text" maxLength="13" value={mpesaDescription} onChange={event => setMpesaDescription(event.target.value)} />
                  <button type="submit" disabled={mpesaLoading}>{mpesaLoading ? 'Sending request...' : 'Send M-Pesa STK Push'}</button>
                </form>
                {mpesaMessage && <div className="panel" role="status"><p>{mpesaMessage}</p><p><strong>Status:</strong> {mpesaPaymentStatus || 'Not started'}</p></div>}
                {mpesaCheckoutRequestId && (
                  <div className="panel">
                    <p><strong>Checkout Request ID:</strong> {mpesaCheckoutRequestId}</p>
                    <button type="button" onClick={handleCheckMpesaStatus}>Check Payment Status</button>
                  </div>
                )}
                <p><strong>Sandbox notice:</strong> This is a test integration. A request acknowledgement is not proof of payment. Final status is received asynchronously through the configured Daraja callback.</p>
              </div>
            </div>
          </section>
        )}

{/* REPORTS CONTENT */}

{activePage === 'Reports' && (

  <section className="dashboard-content">



    <div className="welcome-section">

      <h1>Business Reports</h1>

      <p>View your business performance summary.</p>

    </div>



    <div className="dashboard-panels">



      <div className="panel">

        <h2>Sales Summary</h2>

        <p>Total Sales</p>

        <h2>

          KSh {sales.reduce((total, sale) => total + sale.totalAmount, 0).toLocaleString()}

        </h2>

        <p>Total Transactions: {sales.length}</p>
        <p>Average Sale: KSh {sales.length ? Math.round(sales.reduce((total, sale) => total + sale.totalAmount, 0) / sales.length).toLocaleString() : 0}</p>

      </div>



      <div className="panel">

        <h2>Inventory Summary</h2>

        <p>Total Products: {products.length}</p>

        <p>Low Stock Items: {products.filter(product => Number(product.quantity) <= lowStockThreshold).length}</p>
        <p>Total Units in Stock: {products.reduce((total, product) => total + Number(product.quantity || 0), 0)}</p>

      </div>



      <div className="panel">

        <h2>Expenses Summary</h2>

        <p>Total Expenses</p>

        <h2>

          KSh {expenses.reduce((total, expense) => total + expense.amount, 0).toLocaleString()}

        </h2>

      </div>



    </div>



  </section>

)}

{/* BUSINESS PROFILE CONTENT */}

        {activePage === 'Business Profile' && (
          <section className="dashboard-content">
            <div className="welcome-section">
              <h1>Business Profile</h1>
              <p>Manage the information displayed for your business.</p>
            </div>
            <div className="dashboard-panels">
              <div className="panel">
                <h2>Business Information</h2>
                <form className="product-form" onSubmit={(event) => { event.preventDefault(); handleSaveBusinessProfile() }}>
                  <label>Business Name</label>
                  <input type="text" value={businessProfile.name} onChange={event => setBusinessProfile(previous => ({ ...previous, name: event.target.value }))} />
                  <label>Business Type</label>
                  <input type="text" value={businessProfile.type} onChange={event => setBusinessProfile(previous => ({ ...previous, type: event.target.value }))} />
                  <label>Phone Number</label>
                  <input type="text" value={businessProfile.phone} onChange={event => setBusinessProfile(previous => ({ ...previous, phone: event.target.value }))} />
                  <label>Email Address</label>
                  <input type="email" value={businessProfile.email} onChange={event => setBusinessProfile(previous => ({ ...previous, email: event.target.value }))} />
                  <label>Location</label>
                  <input type="text" value={businessProfile.location} onChange={event => setBusinessProfile(previous => ({ ...previous, location: event.target.value }))} />
                  <button type="submit">Save Business Profile</button>
                  {profileSaved && <p role="status">Business profile saved on this browser.</p>}
                </form>
              </div>
            </div>
          </section>
        )}

        {activePage === 'Settings' && (
          <section className="dashboard-content">
            <div className="welcome-section">
              <h1>System Settings</h1>
              <p>Manage your SMARTBIZ preferences.</p>
            </div>
            <div className="dashboard-panels">
              <div className="panel">
                <h2>Account Settings</h2>
                <form className="product-form" onSubmit={event => event.preventDefault()}>
                  <label>Administrator Display Name</label>
                  <input type="text" value={adminUsername} onChange={event => setAdminUsername(event.target.value)} />
                  <p>Your display name is saved automatically in this browser.</p>
                </form>
              </div>
              <div className="panel">
                <h2>Business Preferences</h2>
                <label>Currency</label>
                <p>Kenyan Shilling (KSh)</p>
                <label>Country</label>
                <p>Kenya</p>
                <label>Low Stock Alert Level</label>
                <input type="number" min="0" value={lowStockThreshold} onChange={event => setLowStockThreshold(Math.max(0, Number(event.target.value)))} />
                <p>Inventory alerts use this stock level.</p>
              </div>
              <div className="panel">
                <h2>System Information</h2>
                <p><strong>System Name:</strong> SMARTBIZ</p>
                <p><strong>Version:</strong> 1.0</p>
                <p><strong>Platform:</strong> React + Django Web Application</p>
                <p><strong>Data:</strong> Django API and SQLite database</p>
              </div>
            </div>
          </section>
        )}



      </main>



    </div>

  )

}



export default App
