import React, { useState, useEffect } from "react";
import QRCode from "react-qr-code";
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  const [name, setName] = useState("Order #123");
  const [amount, setAmount] = useState("199.50");
  const [currency, setCurrency] = useState("INR");
  const [paymentUrl, setPaymentUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState("light");
  
  const API_BASE = "http://localhost:4242";

  const currencyOptions = [
    { code: "INR", name: "Indian Rupee", symbol: "₹" },
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" }
  ];

  const createPaymentLink = async (e) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true);
    setPaymentUrl("");
    setCopied(false);
    
    try {
      const resp = await fetch(`${API_BASE}/create-payment-link`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, amount, currency }),
      });
      
      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.error || "Server error");
      }
      
      const data = await resp.json();
      setPaymentUrl(data.url);
    } catch (err) {
      alert("Error creating payment link: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(paymentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQRCode = () => {
    const svg = document.getElementById("qr-code");
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = theme === "dark" ? "#1e293b" : "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `qr-payment-${name.replace(/\s+/g, '-').toLowerCase()}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === "dark" ? "bg-gradient-to-br from-gray-900 to-slate-800 text-white" : "bg-gradient-to-br from-blue-50 to-indigo-50 text-gray-800"}`}>
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
        <motion.header 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Payment QR Generator
          </h1>
          <p className="text-lg opacity-80 max-w-2xl mx-auto">
            Create secure payment links and generate beautiful QR codes instantly. Powered by Stripe.
          </p>
          
          {/* Theme Toggle */}
          <div className="flex justify-center mt-6">
            <div className={`flex items-center space-x-2 p-2 rounded-full ${theme === "dark" ? "bg-gray-800" : "bg-white shadow"}`}>
              <button
                onClick={() => setTheme("light")}
                className={`px-4 py-2 rounded-full transition-all ${theme === "light" ? "bg-blue-500 text-white shadow" : "text-gray-600"}`}
              >
                ☀️ Light
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`px-4 py-2 rounded-full transition-all ${theme === "dark" ? "bg-gray-700 text-white shadow" : "text-gray-400"}`}
              >
                🌙 Dark
              </button>
            </div>
          </div>
        </motion.header>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Panel - Form */}
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className={`lg:w-2/5 rounded-2xl p-8 ${theme === "dark" ? "bg-gray-800/50 backdrop-blur-sm border border-gray-700" : "bg-white/80 backdrop-blur-sm border border-gray-200 shadow-xl"}`}
          >
            <h2 className="text-2xl font-bold mb-6">Payment Details</h2>
            
            <form onSubmit={createPaymentLink} className="space-y-6">
              <div className="space-y-2">
                <label className="block font-medium">Product / Order Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className={`w-full p-4 rounded-xl border-2 transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${theme === "dark" ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200"}`}
                  placeholder="Enter product or order name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block font-medium">Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">
                      {currencyOptions.find(c => c.code === currency)?.symbol}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      className={`w-full pl-12 p-4 rounded-xl border-2 transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${theme === "dark" ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200"}`}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block font-medium">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className={`w-full p-4 rounded-xl border-2 transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none ${theme === "dark" ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200"}`}
                  >
                    {currencyOptions.map((curr) => (
                      <option key={curr.code} value={curr.code}>
                        {curr.code} - {curr.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${loading ? "opacity-70 cursor-not-allowed" : ""} ${theme === "dark" ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700" : "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl"}`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Payment Link...
                  </span>
                ) : (
                  "🚀 Generate Payment QR Code"
                )}
              </motion.button>
            </form>

            {/* Tips Section */}
            <div className={`mt-8 p-4 rounded-xl ${theme === "dark" ? "bg-gray-700/50" : "bg-blue-50"}`}>
              <h3 className="font-bold mb-2 flex items-center">
                <span className="mr-2">💡</span> Quick Tips
              </h3>
              <ul className="text-sm space-y-1 opacity-80">
                <li>• Enter a descriptive name for easy reference</li>
                <li>• Test with small amounts first</li>
                <li>• QR codes automatically update with changes</li>
                <li>• Download QR for printing or sharing</li>
              </ul>
            </div>
          </motion.div>

          {/* Right Panel - QR Code Display */}
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className={`lg:w-3/5 rounded-2xl p-8 ${theme === "dark" ? "bg-gray-800/50 backdrop-blur-sm border border-gray-700" : "bg-white/80 backdrop-blur-sm border border-gray-200 shadow-xl"}`}
          >
            <h2 className="text-2xl font-bold mb-6">QR Code</h2>
            
            <AnimatePresence mode="wait">
              {paymentUrl ? (
                <motion.div
                  key="qr-code"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* QR Code Container */}
                  <div className="flex flex-col items-center">
                    <div className={`p-8 rounded-2xl ${theme === "dark" ? "bg-white" : "bg-white"} shadow-2xl inline-block`}>
                      <QRCode
                        id="qr-code"
                        value={paymentUrl}
                        size={280}
                        bgColor={"#ffffff"}
                        fgColor={"#000000"}
                      />
                    </div>
                    
                    {/* QR Code Actions */}
                    <div className="flex gap-4 mt-6">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={downloadQRCode}
                        className={`px-6 py-3 rounded-xl font-medium flex items-center ${theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-100 hover:bg-gray-200"}`}
                      >
                        📥 Download QR
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={copyToClipboard}
                        className={`px-6 py-3 rounded-xl font-medium flex items-center ${copied ? "bg-green-500 text-white" : theme === "dark" ? "bg-blue-600 hover:bg-blue-700" : "bg-blue-500 hover:bg-blue-600 text-white"}`}
                      >
                        {copied ? "✅ Copied!" : "📋 Copy URL"}
                      </motion.button>
                    </div>
                  </div>

                  {/* Payment URL */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold">Payment Link</h3>
                      <span className={`text-sm px-3 py-1 rounded-full ${theme === "dark" ? "bg-green-900/30 text-green-400" : "bg-green-100 text-green-700"}`}>
                        ✅ Active
                      </span>
                    </div>
                    
                    <div className={`p-4 rounded-xl break-all font-mono text-sm ${theme === "dark" ? "bg-gray-900" : "bg-gray-100"}`}>
                      {paymentUrl}
                    </div>
                    
                    <a
                      href={paymentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center px-6 py-3 rounded-xl font-medium ${theme === "dark" ? "bg-purple-600 hover:bg-purple-700" : "bg-purple-500 hover:bg-purple-600 text-white"}`}
                    >
                      🔗 Test Payment Link
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-16 text-center"
                >
                  <div className={`w-64 h-64 rounded-2xl flex items-center justify-center mb-8 ${theme === "dark" ? "bg-gray-700/50" : "bg-gray-100"}`}>
                    <div className="text-5xl opacity-30">💳</div>
                  </div>
                  <h3 className="text-xl font-bold mb-4">No QR Code Generated Yet</h3>
                  <p className="opacity-70 max-w-md">
                    Fill in the payment details and click "Generate Payment QR Code" to create your first QR code.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Footer Stats */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}
        >
          <div className={`p-6 rounded-xl text-center ${theme === "dark" ? "bg-gray-800/30" : "bg-white/50"}`}>
            <div className="text-2xl font-bold mb-2">⚡</div>
            <div className="font-bold">Instant Generation</div>
            <div className="text-sm opacity-80">QR codes created in seconds</div>
          </div>
          <div className={`p-6 rounded-xl text-center ${theme === "dark" ? "bg-gray-800/30" : "bg-white/50"}`}>
            <div className="text-2xl font-bold mb-2">🔒</div>
            <div className="font-bold">Secure Payments</div>
            <div className="text-sm opacity-80">Powered by Stripe security</div>
          </div>
          <div className={`p-6 rounded-xl text-center ${theme === "dark" ? "bg-gray-800/30" : "bg-white/50"}`}>
            <div className="text-2xl font-bold mb-2">📱</div>
            <div className="font-bold">Mobile Friendly</div>
            <div className="text-sm opacity-80">Scan with any smartphone</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}