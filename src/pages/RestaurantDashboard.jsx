import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const RestaurantDashboard = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem('userRole');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (role !== 'restaurant') {
      navigate('/login');
    } else {
      fetchOrders();
    }
  }, [role, navigate]);

  const fetchOrders = async () => {
    try {
      // Hardcoding restaurant ID 1 for demonstration
      const response = await fetch('http://localhost:8001/api/restaurant/1/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:8001/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        fetchOrders(); // Refresh the list
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  if (role !== 'restaurant') {
    return null; // Don't render anything while redirecting
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Navbar */}
      <nav className="bg-gray-900 shadow-sm sticky w-full z-50 top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate('/')}>
              <span className="text-2xl font-extrabold text-orange-500 tracking-tight">Crave<span className="text-white">Bite</span> <span className="text-sm font-medium text-gray-400 ml-2">Business</span></span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-300 font-medium">Hello, Restaurant Partner!</span>
              <button 
                onClick={handleLogout}
                className="text-gray-400 hover:text-white transition-colors font-medium text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Manage Your Business</h1>
            <p className="mt-2 text-gray-600">Track orders, manage menu, and view analytics.</p>
          </div>
          <div>
            <button className="bg-orange-600 text-white px-4 py-2 rounded-lg shadow hover:bg-orange-700 transition-colors font-medium flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Menu Item
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Dashboard Stats */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Today's Orders</p>
                <h3 className="text-3xl font-bold text-gray-900">24</h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Revenue</p>
                <h3 className="text-3xl font-bold text-gray-900">$845.50</h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Active Menu Items</p>
                <h3 className="text-3xl font-bold text-gray-900">32</h3>
              </div>
            </div>

            {/* Incoming Orders List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-900">Incoming Orders</h3>
                <span className="bg-orange-100 text-orange-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {orders.filter(o => o.status === 'Pending').length} New
                </span>
              </div>
              
              {orders.length === 0 ? (
                <div className="p-8 text-center text-gray-500">No orders yet.</div>
              ) : (
                <ul className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                  {orders.slice().reverse().map(order => (
                    <li key={order.id} className="px-6 py-5 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-sm font-bold text-gray-900">Order #{order.id}</p>
                          <p className="text-xs text-gray-500 mt-1">Total: <span className="font-semibold text-gray-700">${order.total.toFixed(2)}</span></p>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      
                      <div className="bg-gray-50 rounded p-3 mb-4 border border-gray-100">
                        <ul className="text-sm text-gray-600 space-y-1">
                          {order.items.map((item, idx) => (
                            <li key={idx} className="flex justify-between">
                              <span>{item.quantity}x {item.name}</span>
                              <span className="text-gray-400">${(item.price * item.quantity).toFixed(2)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {order.status === 'Pending' && (
                        <div className="flex space-x-3 mt-4">
                          <button 
                            onClick={() => handleUpdateStatus(order.id, 'Accepted')}
                            className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm"
                          >
                            Accept
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(order.id, 'Rejected')}
                            className="flex-1 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      
                      {order.status === 'Accepted' && (
                        <div className="flex space-x-3 mt-4">
                          <button 
                            onClick={() => handleUpdateStatus(order.id, 'Out for Delivery')}
                            className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                          >
                            Send Out for Delivery
                          </button>
                        </div>
                      )}
                      
                      {order.status === 'Out for Delivery' && (
                        <div className="flex space-x-3 mt-4">
                          <button 
                            onClick={() => handleUpdateStatus(order.id, 'Delivered')}
                            className="flex-1 bg-gray-900 text-white py-2 rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors shadow-sm"
                          >
                            Mark as Delivered
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
              <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Your Restaurant Name</h3>
              <p className="text-sm text-gray-500 mb-4">123 Main Street</p>
              
              <div className="flex items-center justify-center space-x-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                <span className="text-sm font-medium text-gray-700">Accepting Orders</span>
              </div>
              
              <button className="mt-6 w-full px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                Edit Profile
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RestaurantDashboard;
