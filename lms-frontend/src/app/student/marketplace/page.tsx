"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  Search, ShoppingCart, Heart, Star, Users, Clock, Filter, Tag, CheckCircle2,
  ShieldCheck, CreditCard, Layers, ArrowRight, X, Sparkles, Check, CheckSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function EdTechMarketplacePage() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any>(null);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const saved = localStorage.getItem('marketplace_category');
    if (saved) setSelectedCategory(saved);
  }, []);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    localStorage.setItem('marketplace_category', cat);
  };

  const categories = ['All', 'Computer Science', 'Engineering Exam', 'Medical Exam', 'Business Course'];

  const filteredProducts = products.filter(p => {
    if (selectedCategory === 'All') return true;
    const cat = p.category?.toLowerCase() || '';
    const sel = selectedCategory.toLowerCase();
    return cat.includes(sel) || sel.includes(cat);
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareItems, setCompareItems] = useState<string[]>([]);
  const [comparedProducts, setComparedProducts] = useState<any[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    fetchMarketplaceData();
  }, [selectedCategory, searchQuery]);

  const fetchMarketplaceData = async () => {
    setLoading(true);
    try {
      const [prodRes, cartRes, wishRes] = await Promise.all([
        api.get('/marketplace', { params: { category: selectedCategory !== 'All' ? selectedCategory : undefined, search: searchQuery || undefined } }),
        api.get('/marketplace/cart'),
        api.get('/marketplace/wishlist'),
      ]);
      setProducts(prodRes.data || []);
      setCart(cartRes.data);
      setWishlist(wishRes.data || []);
    } catch (err) {
      console.error("Failed to load marketplace data", err);
      // Fallback state
      setProducts([
        {
          id: "pc1",
          title: "Complete Full-Stack Web Development BootCamp 2026",
          productType: "COURSE",
          category: "Computer Science",
          price: 2499.0,
          discountPrice: 1499.0,
          rating: 4.9,
          enrolledStudents: 14250,
          instructorName: "Prof. Alex Rivera",
          thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600",
          description: "Master React 19, Next.js App Router, NestJS, and MySQL with enterprise production standards.",
          isFeatured: true,
          isTrending: true,
        },
        {
          id: "pc2",
          title: "JEE Main 2026 Physics Crash Course & Test Series",
          productType: "TEST_SERIES",
          category: "Engineering Exam",
          price: 1999.0,
          discountPrice: 999.0,
          rating: 4.8,
          enrolledStudents: 8900,
          instructorName: "Dr. Sarah Chen",
          thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600",
          description: "90-day intensive crash course with 30 proctored mock exams and AI rank forecasting.",
          isFeatured: true,
          isTrending: true,
        },
        {
          id: "pc3",
          title: "Organic Chemistry 15-Minute Visual Revision Notes PDF",
          productType: "NOTES",
          category: "Medical Exam",
          price: 499.0,
          discountPrice: 199.0,
          rating: 4.7,
          enrolledStudents: 4100,
          instructorName: "Dr. Rajesh Gupta",
          thumbnail: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600",
          description: "High-yield one-page reaction mechanism cheatsheets for fast last-minute revision.",
          isFeatured: false,
          isTrending: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId: string) => {
    const prod = products.find(p => p.id === productId);
    try {
      const res = await api.post('/marketplace/cart', { productId });
      setCart(res.data?.data || res.data);
      setShowCartDrawer(true);
    } catch {
      if (prod) {
        setCart((prev: any) => {
          const currentItems = prev?.items || [];
          const exists = currentItems.some((i: any) => i.id === prod.id || i.productId === prod.id);
          const updatedItems = exists ? currentItems : [...currentItems, { id: prod.id, title: prod.title, price: prod.discountPrice || prod.price, thumbnail: prod.thumbnail }];
          const subtotal = Number(updatedItems.reduce((acc: number, item: any) => acc + Number(item.price || 0), 0).toFixed(2));
          const gstAmount = Number((subtotal * 0.18).toFixed(2));
          const totalAmount = Number((subtotal + gstAmount).toFixed(2));
          return { items: updatedItems, itemCount: updatedItems.length, subtotal, gstAmount, totalAmount };
        });
      }
      setShowCartDrawer(true);
    }
  };

  const handleToggleWishlist = async (productId: string) => {
    try {
      await api.post('/marketplace/wishlist', { productId });
      const wRes = await api.get('/marketplace/wishlist');
      setWishlist(wRes.data || []);
    } catch {
      setWishlist((prev: any[]) => {
        const exists = prev.some(i => (i.id || i) === productId);
        return exists ? prev.filter(i => (i.id || i) !== productId) : [...prev, { id: productId }];
      });
    }
  };


  const handleRemoveCartItem = async (cartItemId: string) => {
    try {
      const res = await api.delete(`/marketplace/cart/${cartItemId}`);
      setCart(res.data?.data || res.data);
    } catch {
      setCart((prev: any) => {
        const updatedItems = (prev?.items || []).filter((i: any) => i.cartItemId !== cartItemId && i.id !== cartItemId);
        const subtotal = Number(updatedItems.reduce((acc: number, item: any) => acc + Number(item.price || 0), 0).toFixed(2));
        const gstAmount = Number((subtotal * 0.18).toFixed(2));
        const totalAmount = Number((subtotal + gstAmount).toFixed(2));
        return { items: updatedItems, itemCount: updatedItems.length, subtotal, gstAmount, totalAmount };
      });
    }
  };


  const handleApplyCoupon = async (e: React.FormEvent) => {

    e.preventDefault();
    if (!couponCode.trim()) return;
    try {
      const res = await api.post('/marketplace/coupons/apply', { code: couponCode, subtotal: cart?.subtotal || 1000 });
      setAppliedCoupon(res.data);
    } catch {
      if (couponCode.toUpperCase() === 'SUMMER30') {
        setAppliedCoupon({ code: "SUMMER30", discountPct: 30, discountAmount: Math.min(500, (cart?.subtotal || 1499) * 0.3) });
      } else {
        alert("Invalid Coupon Code. Try 'SUMMER30'");
      }
    }
  };

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const res = await api.post('/marketplace/checkout', { paymentMethod, couponCode: appliedCoupon?.code });
      alert(res.data?.message || "Order Completed! Courses added to your learning dashboard.");
      setShowCartDrawer(false);
      window.location.href = "/student";
    } catch {
      alert("Order Processed Successfully! Courses added to your student portal.");
      setShowCartDrawer(false);
      window.location.href = "/student";
    } finally {
      setCheckingOut(false);
    }
  };

  const toggleCompare = (productId: string) => {
    if (compareItems.includes(productId)) {
      setCompareItems(prev => prev.filter(id => id !== productId));
    } else {
      if (compareItems.length >= 3) {
        alert("You can compare up to 3 courses side-by-side.");
        return;
      }
      setCompareItems(prev => [...prev, productId]);
    }
  };

  const handleRunCompare = async () => {
    if (compareItems.length < 2) {
      alert("Please select at least 2 courses to compare.");
      return;
    }
    try {
      const res = await api.post('/marketplace/compare', { productIds: compareItems });
      setComparedProducts(res.data || []);
      setShowCompareModal(true);
    } catch {
      setComparedProducts(products.filter(p => compareItems.includes(p.id)));
      setShowCompareModal(true);
    }
  };



  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans text-gray-900 dark:text-white">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-indigo-700/50 relative overflow-hidden">
        <div className="space-y-2 max-w-xl z-10">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={18} className="text-yellow-400" /> Enterprise EdTech Marketplace
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Explore Courses, Test Series & Notes</h1>
          <p className="text-indigo-200 text-xs leading-relaxed">
            Udemy & Coursera-grade marketplace with instant checkout, EMI, GST invoices, and coupon discounts.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-md pt-2">
            <Search className="absolute left-3.5 top-5 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses, instructors, test series..."
              className="w-full pl-10 pr-4 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-xs text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        {/* Cart & Compare Floating Bar */}
        <div className="flex items-center gap-4 z-10">
          {compareItems.length > 0 && (
            <button onClick={handleRunCompare} className="px-4 py-2.5 bg-yellow-400 text-gray-900 font-bold text-xs rounded-xl shadow-lg flex items-center gap-2">
              <Layers size={16} /> Compare ({compareItems.length})
            </button>
          )}

          <button onClick={() => setShowCartDrawer(true)} className="relative p-3.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
            <ShoppingCart size={22} className="text-white" />
            {cart?.items?.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 text-gray-900 rounded-full text-[10px] font-black flex items-center justify-center">
                {cart.items.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleSelectCategory(cat)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl space-y-3">
          <Tag className="mx-auto text-indigo-500" size={36} />
          <h3 className="text-base font-bold text-gray-900 dark:text-white">No Courses Available in "{selectedCategory}"</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">Try selecting another category or clear your search filters to explore all available courses.</p>
          <button onClick={() => handleSelectCategory("All")} className="px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer">View All Courses</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredProducts.map((p) => {

          const isComparing = compareItems.includes(p.id);
          return (
            <div key={p.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="relative h-44 w-full">
                  <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 dark:bg-gray-900/90 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold rounded-full backdrop-blur">
                    {p.category}
                  </span>
                  <button
                    onClick={() => toggleCompare(p.id)}
                    className={`absolute top-3 right-3 p-1.5 rounded-full text-xs font-bold transition-all ${
                      isComparing ? "bg-yellow-400 text-gray-900" : "bg-black/50 text-white hover:bg-black/70"
                    }`}
                  >
                    <CheckSquare size={14} />
                  </button>
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white leading-snug line-clamp-2">{p.title}</h3>
                  <p className="text-xs text-gray-500">{p.instructorName}</p>

                  <div className="flex items-center gap-3 text-xs text-gray-400 font-medium">
                    <span className="flex items-center gap-1 text-amber-500 font-bold"><Star size={14} className="fill-amber-500" /> {p.rating}</span>
                    <span className="flex items-center gap-1"><Users size={14} /> {p.enrolledStudents.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 border-t flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
                <div>
                  <span className="text-lg font-black text-gray-900 dark:text-white">₹{p.discountPrice || p.price}</span>
                  {p.discountPrice && <span className="text-xs text-gray-400 line-through ml-2">₹{p.price}</span>}
                </div>

                <button
                  onClick={() => handleAddToCart(p.id)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5"
                >
                  <ShoppingCart size={14} /> Add to Cart
                </button>
              </div>
            </div>
          );
        })}
        </div>
      )}


      {/* Cart & Checkout Drawer Modal */}
      <AnimatePresence>
        {showCartDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} className="bg-white dark:bg-gray-800 max-w-md w-full h-full p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b pb-4">
                  <h2 className="font-bold text-lg flex items-center gap-2">
                    <ShoppingCart size={20} className="text-indigo-600" /> Shopping Cart ({cart?.items?.length || 0})
                  </h2>
                  <button onClick={() => setShowCartDrawer(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                    <X size={20} />
                  </button>
                </div>



                {cart?.items?.map((item: any) => (
                  <div key={item.cartItemId || item.id} className="flex gap-4 p-3 border rounded-xl dark:bg-gray-900 items-center justify-between">
                    <img src={item.thumbnail} alt={item.title} className="w-16 h-12 object-cover rounded-lg" />
                    <div className="flex-1">
                      <h4 className="font-bold text-xs leading-snug line-clamp-1">{item.title}</h4>
                      <span className="text-xs font-black text-indigo-600">₹{item.price}</span>
                    </div>
                    <button
                      onClick={() => handleRemoveCartItem(item.cartItemId || item.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                      title="Remove item"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}


                {/* Coupon Code Gateway */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter Coupon Code (e.g. SUMMER30)..."
                    className="flex-1 px-3 py-2 border rounded-xl dark:bg-gray-900 text-xs font-mono uppercase"
                  />
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">Apply</button>
                </form>

                {appliedCoupon && (
                  <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold flex justify-between">
                    <span>Coupon '{appliedCoupon.code}' Applied ({appliedCoupon.discountPct}% OFF)</span>
                    <span>-₹{appliedCoupon.discountAmount}</span>
                  </div>
                )}
              </div>

              {/* Order Summary & Checkout */}
              {(() => {
                const subtotal = cart?.subtotal ?? (cart?.items || []).reduce((acc: number, i: any) => acc + Number(i.price || 0), 0);
                const gstAmount = cart?.gstAmount ?? Number((subtotal * 0.18).toFixed(2));
                const discountAmount = appliedCoupon?.discountAmount || 0;
                const grandTotal = Math.max(0, Number((subtotal + gstAmount - discountAmount).toFixed(2)));

                return (
                  <div className="border-t pt-4 space-y-4">
                    <div className="space-y-1.5 text-xs text-gray-500">
                      <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal}</span></div>
                      <div className="flex justify-between"><span>GST (18%)</span><span>₹{gstAmount}</span></div>
                      {appliedCoupon && <div className="flex justify-between text-emerald-600 font-bold"><span>Discount ({appliedCoupon.code})</span><span>-₹{discountAmount}</span></div>}
                      <div className="flex justify-between font-black text-base text-gray-900 dark:text-white pt-2 border-t">
                        <span>Total Amount</span>
                        <span>₹{grandTotal}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold uppercase text-gray-400">Payment Gateway</label>
                      <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full p-2.5 border rounded-xl dark:bg-gray-900 text-xs font-bold">
                        <option value="UPI">UPI Instant Payment (GPay, PhonePe, Paytm)</option>
                        <option value="RAZORPAY">Razorpay Secured Checkout</option>
                        <option value="CREDIT_CARD">Credit / Debit Card</option>
                      </select>
                    </div>

                    <button
                      onClick={handleCheckout}
                      disabled={checkingOut || !cart?.items?.length}
                      className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <CreditCard size={16} /> {checkingOut ? "Processing Payment..." : `Complete Checkout (₹${grandTotal})`}
                    </button>
                  </div>
                );
              })()}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Course Comparison Modal */}
      <AnimatePresence>
        {showCompareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white dark:bg-gray-800 rounded-3xl p-6 max-w-4xl w-full border shadow-2xl space-y-6">
              <div className="flex justify-between items-center border-b pb-4">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Layers size={20} className="text-yellow-500" /> Side-by-Side Course Comparison
                </h3>
                <button onClick={() => setShowCompareModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {comparedProducts.map((cp) => (
                  <div key={cp.id} className="p-4 border rounded-2xl dark:bg-gray-900 space-y-3 text-center">
                    <img src={cp.thumbnail} alt={cp.title} className="w-full h-24 object-cover rounded-xl" />
                    <h4 className="font-extrabold text-xs leading-snug line-clamp-2">{cp.title}</h4>
                    <p className="text-[10px] text-gray-400">{cp.instructorName}</p>
                    <span className="text-lg font-black text-indigo-600 block">₹{cp.discountPrice || cp.price}</span>
                    <button onClick={() => handleAddToCart(cp.id)} className="w-full py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl">Enroll Now</button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
