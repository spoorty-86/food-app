import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const OrderStatus = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrder(); // Initial fetch
    
    // Poll every 3 seconds
    const intervalId = setInterval(fetchOrder, 3000);
    
    return () => clearInterval(intervalId);
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`http://localhost:8001/api/orders/${id}`);
      if (response.ok) {
        const data = await response.json();
        setOrder(data);
        setError(null);
      } else {
        setError('Order not found');
      }
    } catch (err) {
      console.error('Failed to fetch order status:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <svg className="animate-spin h-10 w-10 text-orange-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center font-sans p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{error || "Something went wrong"}</h2>
          <button onClick={() => navigate('/customer-dashboard')} className="text-orange-600 font-medium hover:text-orange-700">Go to Dashboard</button>
        </div>
      </div>
    );
  }

  // Determine progress step
  const getStep = (status) => {
    switch (status) {
      case 'Pending': return 1;
      case 'Accepted': return 2;
      case 'Out for Delivery': return 3;
      case 'Delivered': return 4;
      case 'Rejected': return -1;
      default: return 1;
    }
  };

  const step = getStep(order.status);
  const isCancelled = step === -1;

  const steps = [
    { num: 1, label: 'Placed', desc: 'We received your order' },
    { num: 2, label: 'Preparing', desc: 'The kitchen is cooking' },
    { num: 3, label: 'Delivering', desc: 'On the way to you' },
    { num: 4, label: 'Delivered', desc: 'Enjoy your meal!' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      {/* Simple Header */}
      <nav className="bg-white shadow-sm sticky w-full z-50 top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button onClick={() => navigate('/customer-dashboard')} className="text-gray-500 hover:text-orange-600 transition-colors p-2 -ml-2 rounded-full hover:bg-orange-50">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">Track Order #{order.id}</span>
            </div>
            <span className="text-sm font-medium text-gray-500">Auto-updating</span>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Progress Tracker */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
          {isCancelled ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Order Cancelled</h2>
              <p className="text-gray-500">The restaurant could not fulfill your order at this time.</p>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 mb-8 text-center">
                {step === 4 ? "Order Delivered!" : "Arriving in ~25 mins"}
              </h2>
              
              <div className="relative">
                {/* Background line */}
                <div className="absolute top-1/2 left-0 w-full h-1.5 bg-gray-200 -translate-y-1/2 rounded-full"></div>
                
                {/* Progress line */}
                <div 
                  className="absolute top-1/2 left-0 h-1.5 bg-orange-600 -translate-y-1/2 rounded-full transition-all duration-1000 ease-in-out"
                  style={{ width: `${(Math.max(1, step) - 1) * (100 / (steps.length - 1))}%` }}
                ></div>
                
                {/* Dots */}
                <div className="relative flex justify-between z-10">
                  {steps.map(s => (
                    <div key={s.num} className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-500 ${
                        step >= s.num ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30' : 'bg-gray-200 text-gray-400'
                      }`}>
                        {step > s.num ? (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <span className="text-sm font-bold">{s.num}</span>
                        )}
                      </div>
                      <div className="mt-3 text-center w-20 absolute top-8">
                        <p className={`text-xs font-bold ${step >= s.num ? 'text-gray-900' : 'text-gray-400'}`}>{s.label}</p>
                        {step === s.num && <p className="text-[10px] text-gray-500 mt-0.5">{s.desc}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-16"></div> {/* Spacer for absolute text */}
            </div>
          )}
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-900">Order Details</h3>
            <span className="text-sm font-medium text-gray-500">Order #{order.id}</span>
          </div>
          <ul className="divide-y divide-gray-100 px-6">
            {order.items && order.items.map((item, idx) => (
              <li key={idx} className="py-4 flex justify-between items-center">
                <div className="flex items-center">
                  <span className="font-bold text-gray-900 mr-4">{item.quantity}x</span>
                  <span className="text-gray-700">{item.name}</span>
                </div>
                <span className="font-medium text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between text-lg font-extrabold text-gray-900">
            <span>Total Paid</span>
            <span className="text-orange-600">${order.total.toFixed(2)}</span>
          </div>
        </div>

      </main>
    </div>
  );
};

export default OrderStatus;
