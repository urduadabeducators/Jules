import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './routes/Home';
import ProductDetail from './routes/ProductDetail';
import Login from './routes/Login';
import Profile from './routes/Profile';
import Checkout from './routes/Checkout';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          backgroundColor: '#0B0D17',
          color: '#F5F5F7'
        }}>
          {/* Header */}
          <Header />

          {/* Main content area */}
          <div style={{ flexGrow: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/product/:slug" element={<ProductDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/checkout" element={<Checkout />} />
            </Routes>
          </div>

          {/* Footer */}
          <Footer />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}
