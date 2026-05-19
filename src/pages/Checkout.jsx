import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Checkout = () => {
  const navigate = useNavigate();
  const useCartHook = typeof useCart !== 'undefined' ? useCart : window.useCart;
  
  if (!useCartHook) return null;
  const { cart, total, setIsCartOpen, clearCart } = useCartHook();
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Close drawer if it was open when navigating here
  React.useEffect(() => {
    setIsCartOpen(false);
  }, [setIsCartOpen]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmitting(true);
    
    // Hardcoding restaurant ID based on the first item in cart, or defaulting to 1
    const restaurantId = cart[0]?.restaurant_id || 1;

    try {
      const response = await fetch('http://localhost:8001/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurant_id: restaurantId,
          items: cart,
          total: total + 5.99, // adding mock delivery fee
          customer_info: { name: 'Guest User', phone: '555-0199' }
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (clearCart) clearCart();
        navigate(`/order/${data.order_id}`);
      }
    } catch (error) {
      console.error('Failed to place order:', error);
      alert('Failed to connect to the server. Is the Python backend running?');
    } finally {
      setIsSubmitting(false);
    }
  };

  // No inline success screen needed anymore

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <button onClick={() => navigate('/customer-dashboard')} className="text-orange-600 font-medium hover:text-orange-700">Browse Restaurants</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      <nav className="bg-white shadow-sm sticky w-full z-50 top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-orange-600 transition-colors p-2 -ml-2 rounded-full hover:bg-orange-50">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <span className="text-xl font-bold text-gray-900">Checkout</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className="p-6 border-b border-gray-100 bg-gray-50">
            <h2 className="text-xl font-extrabold text-gray-900">Order Summary</h2>
          </div>
          <ul className="divide-y divide-gray-100 px-6">
            {cart.map(item => (
              <li key={item.id} className="py-4 flex justify-between items-center">
                <div className="flex items-center">
                  <span className="font-bold text-gray-900 mr-4">{item.quantity}x</span>
                  <span className="text-gray-700">{item.name}</span>
                </div>
                <span className="font-medium text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>$5.99</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-gray-900 pt-3 border-t border-gray-200">
              <span>Total</span>
              <span className="text-orange-600">${(total + 5.99).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button 
          onClick={handlePlaceOrder}
          disabled={isSubmitting}
          className="w-full flex justify-center items-center px-6 py-4 border border-transparent rounded-xl shadow-lg shadow-orange-600/30 text-lg font-extrabold text-white bg-orange-600 hover:bg-orange-700 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {isSubmitting ? (
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : null}
          {isSubmitting ? 'Processing...' : 'Place Order'}
        </button>
      </main>
    </div>
  );
};

export default Checkout;
