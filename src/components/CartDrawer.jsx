import React from 'react';

const CartDrawer = () => {
  const useCartHook = typeof useCart !== 'undefined' ? useCart : window.useCart;
  
  if (!useCartHook) return null; // Fallback during init
  
  const cartState = useCartHook();
  if (!cartState) return null;

  const { cart, removeFromCart, updateQuantity, total, isCartOpen, setIsCartOpen } = cartState;

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-gray-900 bg-opacity-75 backdrop-blur-sm transition-opacity" onClick={() => setIsCartOpen(false)}></div>
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md transform transition ease-in-out duration-500 sm:duration-700 translate-x-0">
          <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
            <div className="flex-1 py-6 overflow-y-auto px-4 sm:px-6">
              <div className="flex items-start justify-between">
                <h2 className="text-xl font-extrabold text-gray-900" id="slide-over-title">Your Order</h2>
                <div className="ml-3 h-7 flex items-center">
                  <button type="button" className="-m-2 p-2 text-gray-400 hover:text-orange-600 transition-colors" onClick={() => setIsCartOpen(false)}>
                    <span className="sr-only">Close panel</span>
                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mt-8">
                <div className="flow-root">
                  {cart.length === 0 ? (
                    <div className="text-center py-20">
                      <svg className="mx-auto h-12 w-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="text-gray-500 text-lg">Your cart is empty.</p>
                      <button className="mt-4 text-orange-600 font-medium hover:text-orange-700" onClick={() => setIsCartOpen(false)}>Browse Menu</button>
                    </div>
                  ) : (
                    <ul role="list" className="-my-6 divide-y divide-gray-100">
                      {cart.map((item) => (
                        <li key={item.id} className="py-6 flex">
                          <div className="flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
                            <img src={item.image} alt={item.name} className="w-full h-full object-center object-cover" />
                          </div>
                          <div className="ml-4 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between text-base font-bold text-gray-900">
                                <h3 className="line-clamp-1">{item.name}</h3>
                                <p className="ml-4 text-orange-600">${(item.price * item.quantity).toFixed(2)}</p>
                              </div>
                              <p className="mt-1 text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50">
                                <button className="px-3 py-1 text-gray-600 hover:text-orange-600 font-bold text-lg" onClick={() => updateQuantity(item.id, -1)}>−</button>
                                <span className="px-2 font-bold text-gray-900 min-w-[2rem] text-center">{item.quantity}</span>
                                <button className="px-3 py-1 text-gray-600 hover:text-orange-600 font-bold text-lg" onClick={() => updateQuantity(item.id, 1)}>+</button>
                              </div>
                              <button type="button" className="text-sm font-medium text-gray-400 hover:text-red-500 transition-colors" onClick={() => removeFromCart(item.id)}>
                                Remove
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {cart.length > 0 && (
              <div className="border-t border-gray-100 py-6 px-4 sm:px-6 bg-gray-50">
                <div className="flex justify-between text-lg font-extrabold text-gray-900 mb-2">
                  <p>Subtotal</p>
                  <p>${total.toFixed(2)}</p>
                </div>
                <p className="text-sm text-gray-500 mb-6">Taxes and delivery fees calculated at checkout.</p>
                <a
                  href="#/checkout"
                  className="w-full flex justify-center items-center px-6 py-4 border border-transparent rounded-xl shadow-lg shadow-orange-600/30 text-base font-extrabold text-white bg-orange-600 hover:bg-orange-700 hover:-translate-y-0.5 transition-all duration-200"
                  onClick={() => setIsCartOpen(false)}
                >
                  Go to Checkout
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
