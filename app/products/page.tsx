'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Service = { id: number; name: string; price: number };
type CartItem = { id: number; quantity: number; service: Service };

export default function ProductsPage() {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loggedInUser = localStorage.getItem('user');
    if (!loggedInUser) router.push('/login');
    else setUser(loggedInUser);

    setServices([
      { id: 1, name: 'Email Hosting', price: 50 },
      { id: 2, name: 'cPanel Hosting', price: 120 },
      { id: 3, name: 'Antivirus', price: 80 },
      { id: 4, name: 'SSL Certificate', price: 40 },
    ]);

    if (loggedInUser) {
      fetch(`/api/cart?username=${loggedInUser}`)
        .then((res) => res.json())
        .then((data) => setCart(data))
        .catch(console.error);
    }
  }, [router]);

  const addToCart = async (service: Service) => {
    if (!user) return;
    setLoading(true);
    
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: user, 
          service_id: service.id,
          quantity: 1 
        }),
      });

      if (!res.ok) throw new Error(`Failed to add to cart: ${res.status}`);
      
      const data = await res.json();
      setCart((prev) => [...prev.filter((c) => c.id !== data.id), data]);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (cartItemId: number) => {
    if (!user) return;
    
    try {
      const res = await fetch(`/api/cart?id=${cartItemId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error(`Failed to remove from cart: ${res.status}`);
      
      setCart((prev) => prev.filter((item) => item.id !== cartItemId));
    } catch (error) {
      console.error('Error removing from cart:', error);
      alert('Failed to remove item from cart. Please try again.');
    }
  };

  const updateQuantity = async (cartItemId: number, newQuantity: number) => {
    if (!user || newQuantity < 1) return;
    
    try {
      const res = await fetch('/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: cartItemId,
          quantity: newQuantity 
        }),
      });

      if (!res.ok) throw new Error(`Failed to update quantity: ${res.status}`);
      
      const data = await res.json();
      setCart((prev) => prev.map(item => 
        item.id === cartItemId ? data : item
      ));
    } catch (error) {
      console.error('Error updating quantity:', error);
      alert('Failed to update quantity. Please try again.');
    }
  };

  const total = cart.reduce((sum, item) => sum + item.service.price * item.quantity, 0);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Welcome back, {user} 👋</h1>
            <p className="text-gray-600 mt-2">Explore our cloud services</p>
          </div>
          <button 
            onClick={handleLogout}
            className="bg-white text-red-600 px-6 py-2 rounded-lg font-semibold hover:bg-red-50 border border-red-200 transition-all duration-200"
          >
            Logout
          </button>
        </div>

        {/* Services Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Available Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <div key={service.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{service.name}</h3>
                <p className="text-2xl font-bold text-blue-600 mb-4">${service.price}</p>
                <button
                  onClick={() => addToCart(service)}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Adding...' : 'Add to Cart'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Cart Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">🛒 Your Shopping Cart</h2>
            {cart.length > 0 && (
              <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
                {cart.length} item{cart.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🛒</div>
              <p className="text-gray-600 text-lg">Your cart is empty</p>
              <p className="text-gray-500">Add some services to get started!</p>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{item.service.name}</h4>
                      <p className="text-gray-600">${item.service.price} each</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-3 bg-white rounded-lg border border-gray-300 p-1">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-semibold text-gray-800">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          +
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right min-w-20">
                        <p className="font-semibold text-gray-800">
                          ${item.service.price * item.quantity}
                        </p>
                      </div>

                      {/* Remove Button */}
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="w-10 h-10 flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg border border-red-200 transition-colors"
                        title="Remove from cart"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t pt-6">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-semibold text-gray-800">Total Amount:</span>
                  <span className="text-2xl font-bold text-blue-600">${total}</span>
                </div>
                <button className="w-full mt-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-green-700 hover:to-emerald-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200">
                  Proceed to Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}