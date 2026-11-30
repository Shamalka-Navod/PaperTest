import { useEffect, useState } from 'react';
import { FiPackage, FiShoppingCart, FiUsers, FiDollarSign, FiLayers, FiClock, FiArchive, FiRefreshCw } from 'react-icons/fi';
import api from '../../services/api';

const Dashboard = () => {
  const [stats,setStats] = useState(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const loadStats=async()=>{try{setLoading(true);setError('');const r=await api.get('/admin/dashboard-stats');setStats(r.data.stats||{});}catch(e){setError(e.response?.data?.message||'Unable to load dashboard stats.');}finally{setLoading(false);}};
  useEffect(()=>{loadStats();},[]);
  const cards=[['Total Products',stats?.totalProducts??0,FiPackage],['Categories',stats?.totalCategories??0,FiLayers],['Total Orders',stats?.totalOrders??0,FiShoppingCart],['Customers',stats?.totalCustomers??0,FiUsers],['Pending Orders',stats?.pendingOrders??0,FiClock],['Total Sales',`Rs. ${Number(stats?.totalSales||0).toLocaleString('en-LK',{minimumFractionDigits:2})}`,FiDollarSign],['Low Stock Products',stats?.lowStockProducts??0,FiArchive]];
  return <div><div className="mb-8 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl sm:text-3xl font-bold text-white">Dashboard</h1><p className="mt-2 text-gray-500">Live overview from your PaperTest database</p></div><button onClick={loadStats} className="inline-flex items-center gap-2 rounded-xl bg-[#D4A63A] px-4 py-2.5 text-sm font-bold text-black"><FiRefreshCw/> Refresh</button></div>
  {error&&<div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([title,value,Icon])=><div key={title} className="rounded-2xl border border-[#292929] bg-[#171717] p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-500">{title}</p><h2 className="mt-2 text-2xl font-bold text-white">{loading?'…':value}</h2></div><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D4A63A]/10"><Icon size={22} className="text-[#D4A63A]"/></div></div></div>)}</div>
  <div className="mt-8 rounded-2xl border border-[#292929] bg-[#171717] p-8"><h3 className="text-xl font-semibold text-white">Store overview</h3><p className="mt-2 text-gray-500">Products, categories, orders, customers, payments, stock and store profile are now managed through the MySQL-backed admin modules.</p></div></div>;
};
export default Dashboard;
