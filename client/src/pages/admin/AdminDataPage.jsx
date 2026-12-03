import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FiRefreshCw, FiSave, FiPlus, FiTrash2, FiEdit2, FiPackage, FiTruck, FiShoppingCart, FiUsers, FiCreditCard, FiBarChart2, FiSettings, FiEye, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import api from '../../services/api';
import { FiPrinter } from 'react-icons/fi';
import paperTasteLogo from '../../assets/images/logo/logo.png';

const titles = { stock: 'Stock Management', suppliers: 'Supplier Management', orders: 'Order Management', customers: 'Customers', payments: 'Payments', reports: 'Reports', settings: 'Store Settings' };
const statusOptions = { orders: ['pending','processing','shipped','delivered','cancelled'], payments: ['pending','paid','failed','refunded'] };
const money = (v) => `Rs. ${Number(v || 0).toLocaleString('en-LK',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const inputClass = 'w-full rounded-xl bg-[#101010] border border-[#333] px-3 py-2.5 text-sm text-white outline-none focus:border-[#D4A63A]';
const btnClass = 'inline-flex items-center gap-2 rounded-xl bg-[#D4A63A] px-4 py-2.5 text-sm font-bold text-black hover:bg-[#c49326] disabled:opacity-50';

export default function AdminDataPage() {
  const location = useLocation();
  const module = location.pathname.split('/').pop();
  const [data,setData] = useState({});
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [form,setForm] = useState({name:'',contact_person:'',phone:'',email:'',address:'',notes:'',status:'active'});
  const [editId,setEditId] = useState(null);
  const [stockForm,setStockForm] = useState({productId:'',variantId:'',quantity:'',reason:'Stock received/adjustment'});
  const [settings,setSettings] = useState({shop_name:'PEPER TASTE',shop_address:'',shop_contact:'',invoice_footer:''});
  const [filter,setFilter] = useState('all');
  const [paymentMethods,setPaymentMethods] = useState([]);
  const [savingPaymentMethod,setSavingPaymentMethod] = useState('');

  const endpoint = useMemo(()=>({stock:'/admin-management/stock',suppliers:'/admin-management/suppliers',orders:'/admin-management/orders',customers:'/admin-management/customers',payments:'/admin-management/payments',reports:'/admin-management/reports',settings:'/admin-management/settings/shop'}[module]),[module]);

  const load = async () => {
    if(!endpoint) return;
    setLoading(true); setError('');
    try {
      const url = module === 'orders' && filter !== 'all' ? `${endpoint}?status=${filter}` : endpoint;
      const res = await api.get(url); setData(res.data || {});
      if(module==='settings') setSettings(res.data.settings || {});
      if(module==='payments') {
        try {
          const methodsRes = await api.get('/admin-management/payment-methods');
          setPaymentMethods(methodsRes.data?.methods || []);
        } catch(methodError) {
          setPaymentMethods([]);
          setError(methodError.response?.data?.message || 'Unable to load payment method settings.');
        }
      }
    } catch(e) { setError(e.response?.data?.message || 'Could not load this section. Please run database/admin_management.sql first and restart the backend.'); }
    finally { setLoading(false); }
  };
  useEffect(()=>{load();},[endpoint,filter]);

  const notify = (message)=>{setNotice(message);setTimeout(()=>setNotice(''),3500);};
  const saveSupplier = async (e)=>{e.preventDefault(); try { if(editId) await api.put(`/admin-management/suppliers/${editId}`,form); else await api.post('/admin-management/suppliers',form); setForm({name:'',contact_person:'',phone:'',email:'',address:'',notes:'',status:'active'});setEditId(null);notify('Supplier saved.');load(); }catch(e){setError(e.response?.data?.message||'Unable to save supplier.');}};
  const editSupplier = (x)=>{setEditId(x.id);setForm({name:x.name||'',contact_person:x.contact_person||'',phone:x.phone||'',email:x.email||'',address:x.address||'',notes:x.notes||'',status:x.status||'active'});window.scrollTo({top:0,behavior:'smooth'});};
  const deleteSupplier = async (id)=>{if(!confirm('Delete this supplier?'))return;try{await api.delete(`/admin-management/suppliers/${id}`);notify('Supplier deleted.');load();}catch(e){setError(e.response?.data?.message||'Unable to delete supplier.');}};
  const adjustStock = async(e)=>{e.preventDefault();try{await api.post('/admin-management/stock/adjust',{productId:stockForm.productId,variantId:stockForm.variantId||null,quantity:Number(stockForm.quantity),reason:stockForm.reason});setStockForm({...stockForm,quantity:''});notify('Stock adjusted successfully.');load();}catch(e){setError(e.response?.data?.message||'Stock update failed.');}};
  const updateOrder = async(id,value)=>{try{await api.patch(`/admin-management/orders/${id}/status`,{order_status:value});notify('Order status updated.');load();}catch(e){setError(e.response?.data?.message||'Unable to update order.');}};
  const updatePayment = async(id,value)=>{try{await api.patch(`/admin-management/payments/${id}/status`,{payment_status:value});notify('Payment status updated.');load();}catch(e){setError(e.response?.data?.message||'Unable to update payment.');}};
  const updatePaymentMethodField = (key,field,value) => {
    setPaymentMethods((previous) => previous.map((method) =>
      method.method_key === key ? { ...method, [field]: value } : method
    ));
  };
  const savePaymentMethod = async (method) => {
    setSavingPaymentMethod(method.method_key);
    setError('');
    try {
      await api.put(`/admin-management/payment-methods/${method.method_key}`, {
        display_name: method.display_name,
        enabled: Boolean(Number(method.enabled)),
        instructions: method.instructions || '',
      });
      notify(`${method.display_name} settings saved successfully.`);
      const refreshed = await api.get('/admin-management/payment-methods');
      setPaymentMethods(refreshed.data?.methods || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Unable to save payment method settings.');
    } finally {
      setSavingPaymentMethod('');
    }
  };
  const clearStockHistory = async()=>{if(!window.confirm('Clear all recent stock movement history? Stock quantities will NOT change.'))return;try{await api.delete('/admin-management/stock/history');notify('Stock movement history cleared. Stock quantities were not changed.');await load();}catch(e){setError(e.response?.data?.message||'Unable to clear stock movement history.');}};
  const showCustomer = async(customer)=>{try{const res=await api.get(`/admin-management/customers/${customer.id}`);const d=res.data;const orders=(d.orders||[]).map(o=>`${o.order_number} | ${new Date(o.created_at).toLocaleDateString()} | ${money(o.total)} | ${o.order_status}`).join('\n')||'No orders yet';window.alert(`Customer: ${d.customer.first_name||''} ${d.customer.last_name||''}\nUsername: ${d.customer.username||'-'}\nEmail: ${d.customer.email||'-'}\nPhone: ${d.customer.phone||'-'}\n\nOrder history:\n${orders}`);}catch(e){setError(e.response?.data?.message||'Unable to load customer details.');}};
  const updateCustomerStatus = async(customer,status)=>{if(!window.confirm(`${status==='rejected'?'Reject':'Restore'} this customer? Customer and order history will be retained.`))return;try{await api.patch(`/admin-management/customers/${customer.id}/status`,{account_status:status});notify(status==='rejected'?'Customer marked as rejected.':'Customer restored to active.');await load();}catch(e){setError(e.response?.data?.message||'Unable to update customer status. Run admin_management.sql first.');}};



const printOrder = (order) => {
  const safe = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const date = order.created_at
    ? new Date(order.created_at).toLocaleDateString("en-GB")
    : "-";

  const items = (order.items || []).map((item) => `
    <tr>
      <td>
        <strong>${safe(item.product_name || "Product")}</strong>
        <div class="muted">${safe(item.weight || "Standard")}</div>
      </td>
      <td class="center">${Number(item.quantity || 0)}</td>
      <td class="right">${money(item.unit_price)}</td>
      <td class="right">${money(item.subtotal)}</td>
    </tr>
  `).join("");

  const printWindow = window.open("", "_blank", "width=900,height=700");

  if (!printWindow) {
    alert("Please allow pop-ups to print the order.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Order ${safe(order.order_number)}</title>

      <style>
        @page {
          size: A4;
          margin: 15mm;
        }

        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          color: #222;
          font-size: 12px;
          margin: 0;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 2px solid #D4A63A;
          padding-bottom: 15px;
          margin-bottom: 22px;
        }

        
.invoice-logo-box {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #080808;
  width: 120px;
  height: 58px;
  padding: 3px;
  border-radius: 4px;
  overflow: hidden;
  box-sizing: border-box;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.invoice-logo {
  display: block;
  width: 200%;
  height: 150%;
  object-fit: contain;
  transform: scale(1.45);
}


        .invoice-title {
          text-align: right;
        }

        .invoice-title h1 {
          margin: 0 0 6px;
          font-size: 25px;
          color: #b48620;
        }

        .muted {
          color: #777;
          font-size: 11px;
          margin-top: 5px;
        }

        .section {
          margin: 20px 0;
        }

        .section h3 {
          font-size: 13px;
          color: #b48620;
          border-bottom: 1px solid #ddd;
          padding-bottom: 7px;
          margin-bottom: 10px;
        }

        .details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 30px;
        }

        .detail {
          line-height: 1.7;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 12px;
        }

        th {
          background: #f4eddd;
          color: #333;
          text-align: left;
          padding: 10px 8px;
          border-bottom: 1px solid #d8c18b;
        }

        td {
          padding: 11px 8px;
          border-bottom: 1px solid #e5e5e5;
          vertical-align: top;
        }

        .center {
          text-align: center;
        }

        .right {
          text-align: right;
        }

        .totals {
          width: 280px;
          margin: 22px 0 0 auto;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 7px 0;
          border-bottom: 1px solid #eee;
        }

        .grand-total {
          font-size: 16px;
          font-weight: bold;
          color: #a77b19;
          border-top: 2px solid #D4A63A;
          margin-top: 7px;
          padding-top: 12px;
        }

        .payment {
          margin-top: 22px;
          padding: 12px;
          background: #f8f5ed;
          border-left: 3px solid #D4A63A;
        }

        .footer {
          margin-top: 45px;
          padding-top: 15px;
          text-align: center;
          border-top: 1px solid #ddd;
          color: #777;
          line-height: 1.7;
        }

        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .invoice-logo-box {
    background: #080808 !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
        }
      </style>
    </head>

    <body>
      <div class="header">
        <div class="invoice-logo-box">
          <img
            src="${paperTasteLogo}"
            alt="Paper Taste"
            class="invoice-logo"
          />
        </div>

        <div class="invoice-title">
          <h1>ORDER INVOICE</h1>
          <strong>${safe(order.order_number)}</strong>
          <div class="muted">Date: ${safe(date)}</div>
        </div>
      </div>

      <div class="section">
        <h3>CUSTOMER DETAILS</h3>

        <div class="details">
          <div class="detail">
            <strong>Customer Name:</strong><br>
            ${safe(`${order.first_name || ""} ${order.last_name || ""}`.trim() || "Customer")}
          </div>

          <div class="detail">
            <strong>Phone:</strong><br>
            ${safe(order.phone || "-")}
          </div>

          <div class="detail">
            <strong>Email:</strong><br>
            ${safe(order.email || "-")}
          </div>

          <div class="detail">
            <strong>Delivery Address:</strong><br>
            ${safe(order.shipping_address || "-")}
            ${safe(order.shipping_city || "")}
            ${safe(order.shipping_postal_code || "")}
          </div>
        </div>
      </div>

      <div class="section">
        <h3>ORDER ITEMS</h3>

        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th class="center">Qty</th>
              <th class="right">Unit Price</th>
              <th class="right">Subtotal</th>
            </tr>
          </thead>

          <tbody>
            ${items}
          </tbody>
        </table>
      </div>

      <div class="totals">
        <div class="total-row">
          <span>Subtotal</span>
          <strong>${money(order.subtotal)}</strong>
        </div>

        <div class="total-row">
          <span>Delivery Fee</span>
          <strong>${money(order.delivery_fee)}</strong>
        </div>

        <div class="total-row grand-total">
          <span>Grand Total</span>
          <strong>${money(order.total)}</strong>
        </div>
      </div>

      <div class="payment">
        <strong>Payment Method:</strong>
        ${safe(order.payment_method || "-")}
      </div>

      <div class="footer">
        <strong>Thank You for Shopping with PEPER TASTE!</strong>
        <br>
        Seal It | Love It | Relish It
      </div>

      <script>
        window.onload = function () {
          const logo = document.querySelector(".invoice-logo");

          const printNow = () => {
            setTimeout(() => {
              window.focus();
              window.print();
            }, 300);
          };

          if (logo && logo.complete && logo.naturalWidth > 0) {
            printNow();
          } else if (logo) {
            logo.onload = printNow;
            logo.onerror = printNow;
          } else {
            printNow();
          }
        };
      </script>
    </body>
    </html>
  `);

  printWindow.document.close();
};



const deleteCancelledOrder = async (order) => {
  if (order.order_status !== "cancelled") {
    setError("Only cancelled orders can be deleted.");
    return;
  }

  const confirmed = window.confirm(
    `Delete cancelled order ${order.order_number}?\n\n` +
    "This permanently removes the order record. Stock will NOT change."
  );

  if (!confirmed) return;

  try {
    await api.delete(
      `/admin-management/orders/${order.id}`
    );

    notify("Cancelled order deleted.");
    await load();
  } catch (e) {
    setError(
      e.response?.data?.message ||
      "Unable to delete cancelled order."
    );
  }
};

  const saveSettings = async(e)=>{e.preventDefault();try{await api.put('/admin-management/settings/shop',settings);notify('Shop profile saved to database.');load();}catch(e){setError(e.response?.data?.message||'Unable to save settings.');}};

  const headingIcon = {stock:FiPackage,suppliers:FiTruck,orders:FiShoppingCart,customers:FiUsers,payments:FiCreditCard,reports:FiBarChart2,settings:FiSettings}[module] || FiPackage;
  const Icon=headingIcon;
  const panel='rounded-2xl border border-[#292929] bg-[#171717] p-5';
  const table='w-full min-w-[760px] text-left text-sm';
  const th='border-b border-[#333] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500';
  const td='border-b border-[#292929] px-3 py-3 text-gray-300 align-middle';

  if(!titles[module]) return <div className={panel}>Admin module not found.</div>;
  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><div className="rounded-xl border border-[#D4A63A]/20 bg-[#D4A63A]/10 p-3 text-[#D4A63A]"><Icon size={23}/></div><div><h1 className="text-2xl font-bold text-white">{titles[module]}</h1><p className="mt-1 text-sm text-gray-500">Database-connected store management</p></div></div><button className={btnClass} onClick={load}><FiRefreshCw/> Refresh</button></header>
    {notice&&<div className="rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">{notice}</div>}
    {error&&<div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
    {loading?<div className={`${panel} py-12 text-center text-gray-400`}><FiRefreshCw className="mx-auto mb-3 animate-spin text-[#D4A63A]" size={24}/>Loading from database...</div>:<>
      {module==='settings'&&<form onSubmit={saveSettings} className={`${panel} max-w-3xl space-y-4`}><h2 className="text-lg font-bold">Shop details for invoice / print</h2><p className="text-sm text-gray-500">Fields adopted from your uploaded HTML: Shop Name, Address and Contact. These are stored in MySQL, not browser localStorage.</p>{[['shop_name','Shop Name'],['shop_address','Shop Address'],['shop_contact','Shop Contact'],['invoice_footer','Invoice Footer']].map(([key,label])=><label key={key} className="block space-y-1.5"><span className="text-sm text-gray-400">{label}</span><input className={inputClass} value={settings[key]||''} onChange={e=>setSettings({...settings,[key]:e.target.value})}/></label>)}<button className={btnClass}><FiSave/> Save Shop Details</button></form>}
      {module==='suppliers'&&<><form onSubmit={saveSupplier} className={`${panel} grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3`}><h2 className="md:col-span-2 xl:col-span-3 text-lg font-bold">{editId?'Edit Supplier':'Add Supplier'}</h2>{[['name','Supplier Name'],['contact_person','Contact Person'],['phone','Phone'],['email','Email'],['address','Address'],['notes','Notes']].map(([k,l])=><label key={k} className="space-y-1"><span className="text-xs text-gray-500">{l}</span><input className={inputClass} required={k==='name'} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}<label className="space-y-1"><span className="text-xs text-gray-500">Status</span><select className={inputClass} value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="active">Active</option><option value="inactive">Inactive</option></select></label><div className="flex items-end gap-2"><button className={btnClass}><FiSave/> Save</button>{editId&&<button type="button" className="rounded-xl border border-[#444] px-4 py-2.5 text-sm" onClick={()=>{setEditId(null);setForm({name:'',contact_person:'',phone:'',email:'',address:'',notes:'',status:'active'});}}>Cancel</button>}</div></form><div className={`${panel} overflow-x-auto`}><table className={table}><thead><tr>{['Supplier','Contact','Phone','Email','Status','Actions'].map(x=><th className={th} key={x}>{x}</th>)}</tr></thead><tbody>{(data.suppliers||[]).map(x=><tr key={x.id}><td className={td}>{x.name}</td><td className={td}>{x.contact_person||'-'}</td><td className={td}>{x.phone||'-'}</td><td className={td}>{x.email||'-'}</td><td className={td}>{x.status}</td><td className={td}><button className="mr-3 text-[#D4A63A]" onClick={()=>editSupplier(x)}><FiEdit2/></button><button className="text-red-400" onClick={()=>deleteSupplier(x.id)}><FiTrash2/></button></td></tr>)}</tbody></table></div></>}
      {module==='stock'&&<><form onSubmit={adjustStock} className={`${panel} grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4`}><h2 className="md:col-span-2 xl:col-span-4 text-lg font-bold">Adjust Stock (receive / correction)</h2><select required className={inputClass} value={stockForm.productId} onChange={e=>setStockForm({...stockForm,productId:e.target.value,variantId:''})}><option value="">Select product</option>{(data.products||[]).map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select><select className={inputClass} value={stockForm.variantId} onChange={e=>setStockForm({...stockForm,variantId:e.target.value})}><option value="">Legacy product stock</option>{(data.variants||[]).filter(v=>String(v.product_id)===String(stockForm.productId)).map(v=><option key={v.id} value={v.id}>{v.weight} (current {v.stock_quantity})</option>)}</select><input required type="number" step="1" className={inputClass} placeholder="+ stock received / - correction" value={stockForm.quantity} onChange={e=>setStockForm({...stockForm,quantity:e.target.value})}/><input className={inputClass} placeholder="Reason" value={stockForm.reason} onChange={e=>setStockForm({...stockForm,reason:e.target.value})}/><button className={btnClass}><FiSave/> Apply Stock</button></form><div className={`${panel} overflow-x-auto`}><h2 className="mb-4 text-lg font-bold">Current Stock</h2><table className={table}><thead><tr>{['Product','Category','Variant','Stock','Status'].map(x=><th className={th} key={x}>{x}</th>)}</tr></thead><tbody>{(data.products||[]).flatMap(p=>{const vs=(data.variants||[]).filter(v=>Number(v.product_id)===Number(p.id));return vs.length?vs.map(v=><tr key={`v${v.id}`}><td className={td}>{p.name}</td><td className={td}>{p.category_name||'-'}</td><td className={td}>{v.weight}</td><td className={td}>{v.stock_quantity}</td><td className={td}>{v.status}</td></tr>):[<tr key={`p${p.id}`}><td className={td}>{p.name}</td><td className={td}>{p.category_name||'-'}</td><td className={td}>Standard</td><td className={td}>{p.stock_quantity}</td><td className={td}>{p.status}</td></tr>]})}</tbody></table></div><div className={`${panel} overflow-x-auto`}><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Recent Stock Movements</h2><button type="button" onClick={clearStockHistory} className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300"><FiTrash2/> Clear History</button></div><table className={table}><thead><tr>{['Date','Product','Weight','Change','Previous → New','Reason'].map(x=><th className={th} key={x}>{x}</th>)}</tr></thead><tbody>{(data.movements||[]).length===0?<tr><td className={td} colSpan={6}>No stock movement history available.</td></tr>:(data.movements||[]).map(m=><tr key={m.id}><td className={td}>{new Date(m.created_at).toLocaleString()}</td><td className={td}>{m.product_name}</td><td className={td}>{m.weight||'Standard'}</td><td className={td}>{m.change_quantity>0?'+':''}{m.change_quantity}</td><td className={td}>{m.previous_quantity} → {m.new_quantity}</td><td className={td}>{m.reason}</td></tr>)}</tbody></table></div></>}
      
{module === "orders" && (
  <div className={`${panel} overflow-x-auto`}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold">Customer Orders</h2>

      <select
        className={`${inputClass} max-w-[200px]`}
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">All statuses</option>
        {statusOptions.orders.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>

    <table className={table}>
      <thead>
        <tr>
          {[
            "Order / Products",
            "Customer",
            "Date",
            "Amount",
            "Payment",
            "Order Status",
            "Update",
          ].map((x) => (
            <th className={th} key={x}>
              {x}
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {(data.orders || []).map((o) => (
          <tr key={o.id}>
            <td className={td}>
              <div className="font-semibold text-white">
                {o.order_number}
              </div>

              <div className="mt-2 space-y-1">
                {(o.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#333] bg-[#101010] p-2 text-xs"
                  >
                    <div className="font-medium text-[#D4A63A]">
                      {item.product_name || "Product"}
                    </div>

                    <div className="mt-1 text-gray-400">
                      Weight: {item.weight || "Standard"}
                      {" | "}
                      Qty: {item.quantity}
                    </div>

                    <div className="text-gray-400">
                      Unit: {money(item.unit_price)}
                      {" | "}
                      Subtotal: {money(item.subtotal)}
                    </div>
                  </div>
                ))}

                {(!o.items || o.items.length === 0) && (
                  <span className="text-xs text-gray-500">
                    No order items
                  </span>
                )}
              </div>
            </td>

            <td className={td}>
              {`${o.first_name || ""} ${o.last_name || ""}`.trim() ||
                `User ${o.user_id}`}
              <div className="text-xs text-gray-500">
                {o.email}
              </div>
            </td>

            <td className={td}>
              {new Date(o.created_at).toLocaleDateString()}
            </td>

            <td className={td}>{money(o.total)}</td>

            <td className={td}>
              {o.payment_status || "pending"}
            </td>

            <td className={td}>
              <span
                className={`rounded-full px-3 py-1 text-xs ${
                  o.order_status === "cancelled"
                    ? "bg-red-500/10 text-red-300"
                    : o.order_status === "delivered"
                    ? "bg-green-500/10 text-green-300"
                    : o.order_status === "shipped"
                    ? "bg-blue-500/10 text-blue-300"
                    : "bg-[#D4A63A]/10 text-[#D4A63A]"
                }`}
              >
                {o.order_status}
              </span>
            </td>

            <td className={td}>
              <div className="flex flex-col gap-2">
                <select
                  className="rounded-lg border border-[#333] bg-[#101010] p-2"
                  value={o.order_status}
                  onChange={(e) =>
                    updateOrder(o.id, e.target.value)
                  }
                >
                  {statusOptions.orders.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <button
  type="button"
  onClick={() => printOrder(o)}
  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4A63A]/40 bg-[#D4A63A]/10 px-3 py-2 text-xs font-semibold text-[#D4A63A] hover:bg-[#D4A63A]/20"
>
  <FiPrinter />
  Print Order
</button>

                {o.order_status === "cancelled" && (
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300"
                    onClick={() => deleteCancelledOrder(o)}
                  >
                    <FiTrash2 />
                    Delete Order
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

      {module==='customers'&&<div className={`${panel} overflow-x-auto`}><h2 className="mb-4 text-lg font-bold">Registered Customers</h2><p className="mb-3 text-xs text-gray-500">Show customer details and order history. Reject/restore status does not delete customer or order records.</p><table className={table}><thead><tr>{['Customer','Username','Email','Phone','Orders','Total spent','Status','Joined','Actions'].map(x=><th className={th} key={x}>{x}</th>)}</tr></thead><tbody>{(data.customers||[]).map(c=><tr key={c.id}><td className={td}>{c.first_name} {c.last_name}</td><td className={td}>{c.username}</td><td className={td}>{c.email}</td><td className={td}>{c.phone||'-'}</td><td className={td}>{c.order_count}</td><td className={td}>{money(c.total_spent)}</td><td className={td}><span className={`rounded-full px-3 py-1 text-xs ${c.account_status==='rejected'?'bg-red-500/10 text-red-300':'bg-green-500/10 text-green-300'}`}>{c.account_status||'active'}</span></td><td className={td}>{c.created_at?new Date(c.created_at).toLocaleDateString():'-'}</td><td className={td}><div className="flex gap-2"><button title="Show details" onClick={()=>showCustomer(c)} className="rounded-lg bg-sky-500/10 p-2 text-sky-300"><FiEye/></button>{c.account_status==='rejected'?<button title="Restore" onClick={()=>updateCustomerStatus(c,'active')} className="rounded-lg bg-green-500/10 p-2 text-green-300"><FiCheckCircle/></button>:<button title="Reject" onClick={()=>updateCustomerStatus(c,'rejected')} className="rounded-lg bg-red-500/10 p-2 text-red-300"><FiXCircle/></button>}</div></td></tr>)}</tbody></table></div>}
      {module==='payments'&&<>
        <div className={`${panel} space-y-5`}>
          <div>
            <h2 className="text-lg font-bold">Payment Method Settings</h2>
            <p className="mt-1 text-sm text-gray-500">Enable or disable checkout methods and edit the name and instructions customers see at checkout.</p>
          </div>
          {paymentMethods.length === 0 ? (
            <p className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm text-yellow-200">No payment methods were returned. Check that the payment_method_settings table contains its three default records.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              {paymentMethods.map((method) => (
                <div key={method.method_key} className="rounded-xl border border-[#333] bg-[#101010] p-4 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{method.display_name}</p>
                      <p className="mt-1 text-xs text-gray-500">{method.method_key}</p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={Boolean(Number(method.enabled))}
                        onChange={(e) => updatePaymentMethodField(method.method_key, 'enabled', e.target.checked ? 1 : 0)}
                        className="h-4 w-4 accent-[#D4A63A]"
                      />
                      <span className={Number(method.enabled) ? 'text-green-300' : 'text-gray-400'}>{Number(method.enabled) ? 'Enabled' : 'Disabled'}</span>
                    </label>
                  </div>
                  <label className="block space-y-1.5">
                    <span className="text-xs text-gray-400">Display Name</span>
                    <input
                      className={inputClass}
                      value={method.display_name || ''}
                      onChange={(e) => updatePaymentMethodField(method.method_key, 'display_name', e.target.value)}
                      maxLength={100}
                      required
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs text-gray-400">Customer Instructions</span>
                    <textarea
                      className={`${inputClass} min-h-[100px] resize-y`}
                      value={method.instructions || ''}
                      onChange={(e) => updatePaymentMethodField(method.method_key, 'instructions', e.target.value)}
                      rows={3}
                    />
                  </label>
                  {method.method_key === 'online_payment' && (
                    <p className="text-xs text-yellow-300">Online gateway is not connected. Enabling this option does not process card payments.</p>
                  )}
                  <button
                    type="button"
                    className={btnClass}
                    disabled={savingPaymentMethod === method.method_key || !String(method.display_name || '').trim()}
                    onClick={() => savePaymentMethod(method)}
                  >
                    <FiSave /> {savingPaymentMethod === method.method_key ? 'Saving...' : 'Save Method'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className={`${panel} overflow-x-auto`}>
          <h2 className="mb-4 text-lg font-bold">Payment Status & Follow-up</h2>
          <table className={table}>
            <thead><tr>{['Order','Customer','Date','Method','Amount','Order status','Payment status','Update'].map(x=><th className={th} key={x}>{x}</th>)}</tr></thead>
            <tbody>
              {(data.payments||[]).map(p=><tr key={p.order_id}>
                <td className={td}>{p.order_number}</td>
                <td className={td}>{p.first_name} {p.last_name}</td>
                <td className={td}>{new Date(p.created_at).toLocaleDateString()}</td>
                <td className={td}>{p.payment_method}</td>
                <td className={td}>{money(p.total)}</td>
                <td className={td}>{p.order_status}</td>
                <td className={td}>{p.payment_status}</td>
                <td className={td}><select className="rounded-lg bg-[#101010] border border-[#333] p-2" value={p.payment_status} onChange={e=>updatePayment(p.order_id,e.target.value)}>{statusOptions.payments.map(s=><option key={s}>{s}</option>)}</select></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </>}
      {module==='reports'&&<><div className="grid grid-cols-1 gap-4 md:grid-cols-3">{[['Orders',data.summary?.order_count],['Gross sales',money(data.summary?.gross_sales)],['Paid sales',money(data.summary?.paid_sales)]].map(([t,v])=><div className={panel} key={t}><p className="text-sm text-gray-500">{t}</p><p className="mt-2 text-2xl font-bold text-[#D4A63A]">{v??'—'}</p></div>)}</div><div className={`${panel} overflow-x-auto`}><h2 className="mb-4 text-lg font-bold">Monthly Sales (last 12 months)</h2><table className={table}><thead><tr>{['Month','Orders','Sales'].map(x=><th className={th} key={x}>{x}</th>)}</tr></thead><tbody>{(data.monthly||[]).map(m=><tr key={m.month}><td className={td}>{m.month}</td><td className={td}>{m.orders_count}</td><td className={td}>{money(m.sales)}</td></tr>)}</tbody></table></div><div className={`${panel} overflow-x-auto`}><h2 className="mb-4 text-lg font-bold">Top Selling Products</h2><table className={table}><thead><tr>{['Product','Units sold','Revenue'].map(x=><th className={th} key={x}>{x}</th>)}</tr></thead><tbody>{(data.topProducts||[]).map((p,i)=><tr key={i}><td className={td}>{p.name}</td><td className={td}>{p.units_sold}</td><td className={td}>{money(p.revenue)}</td></tr>)}</tbody></table></div></>}
    </>}</div>;
}
