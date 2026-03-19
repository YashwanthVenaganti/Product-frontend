import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Sidebar       from './components/common/Sidebar';

import './index.css';
import Dashboard from './Pages/Dashboard';
import ProductList from './Pages/ProductList.jsx';
import ProductForm from './Pages/ProductForm';
import ProductDetail from './Pages/ProductDetail';
import Categories from './Pages/Categories';
import Search from './Pages/Search';
import ToastProvider from './context/ToastProvider.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <div className="app-layout">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/"                    element={<Dashboard />} />
              <Route path="/products"            element={<ProductList />} />
              <Route path="/products/new"        element={<ProductForm />} />
              <Route path="/products/:id"        element={<ProductDetail />} />
              <Route path="/products/:id/edit"   element={<ProductForm />} />
              <Route path="/categories"          element={<Categories />} />
              <Route path="/search"              element={<Search />} />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </BrowserRouter>
  );
}