import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import api from "./api";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <aside className="sidebar">
      <h2>ERP Portal</h2>
      <Link to="/" className={`nav-link ${location.pathname === "/" ? "active" : ""}`}>
        Dashboard
      </Link>
      <Link to="/customers" className={`nav-link ${location.pathname === "/customers" ? "active" : ""}`}>
        Customers CRM
      </Link>
      <Link to="/products" className={`nav-link ${location.pathname === "/products" ? "active" : ""}`}>
        Inventory
      </Link>
      <Link to="/challans/new" className={`nav-link ${location.pathname === "/challans/new" ? "active" : ""}`}>
        Create Challan
      </Link>
      
      <div style={{ marginTop: 'auto' }}>
        <button onClick={handleLogout} className="btn btn-secondary w-full">Logout</button>
      </div>
    </aside>
  );
};

const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="app-container">
    <Sidebar />
    <main className="main-content">{children}</main>
  </div>
);

const Dashboard = () => (
  <div className="animate-fade-in">
    <h1>Dashboard</h1>
    <div className="card">
      <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Welcome back!</h3>
      <p style={{ color: 'var(--text-muted)' }}>Here is your overview for today. Navigation is on the left.</p>
    </div>
  </div>
);

const CreateChallan = () => {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ customerId: "", items: [{ productId: "", quantity: 1 }] });
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/customers").then(res => setCustomers(res.data.data)).catch(console.error);
    api.get("/products").then(res => setProducts(res.data)).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent, status: string) => {
    e.preventDefault();
    if (!form.customerId) {
      alert("Please select a customer.");
      return;
    }
    try {
      await api.post("/challans", {
        customerId: Number(form.customerId),
        status,
        products: form.items.map(i => ({ productId: Number(i.productId), quantity: Number(i.quantity) }))
      });
      alert(`Challan saved as ${status}`);
      navigate("/");
    } catch (err: any) { 
      alert(err.response?.data?.error || "Error creating challan"); 
    }
  };

  const updateItem = (idx: number, field: string, value: any) => {
    const newItems = [...form.items];
    (newItems[idx] as any)[field] = value;
    setForm({...form, items: newItems});
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { productId: "", quantity: 1 }] });
  };

  const removeItem = (idx: number) => {
    const newItems = form.items.filter((_, i) => i !== idx);
    setForm({ ...form, items: newItems });
  };

  return (
    <div className="animate-fade-in">
      <h1>Create Sales Challan</h1>
      <form className="card max-w-2xl">
        <div className="form-group">
          <label>Select Customer</label>
          <select value={form.customerId} onChange={e => setForm({...form, customerId: e.target.value})}>
            <option value="">Choose a customer...</option>
            {customers.map((c: any) => <option key={c.id} value={c.id}>{c.customerName}</option>)}
          </select>
        </div>
        
        <label>Products</label>
        {form.items.map((item, idx) => (
          <div key={idx} className="flex gap-4 mb-4 items-center">
            <div style={{ flex: 1 }}>
              <select value={item.productId} onChange={e => updateItem(idx, 'productId', e.target.value)}>
                <option value="">Select Product...</option>
                {products.map((p: any) => <option key={p.id} value={p.id}>{p.productName} (Stock: {p.currentStock})</option>)}
              </select>
            </div>
            <div style={{ width: '100px' }}>
              <input type="number" min="1" value={item.quantity} onChange={e => updateItem(idx, 'quantity', Number(e.target.value))} />
            </div>
            {form.items.length > 1 && (
              <button type="button" onClick={() => removeItem(idx)} className="btn btn-danger" style={{ padding: '0.75rem' }}>
                X
              </button>
            )}
          </div>
        ))}
        
        <button type="button" onClick={addItem} className="btn btn-secondary mb-6">
          + Add Product
        </button>

        <div className="flex gap-4 mt-6">
          <button type="button" onClick={(e) => handleSubmit(e, "DRAFT")} className="btn btn-secondary">Save as Draft</button>
          <button type="button" onClick={(e) => handleSubmit(e, "CONFIRMED")} className="btn btn-primary">Confirm Challan</button>
        </div>
      </form>
    </div>
  );
};

const Login = ({ onLogin }: { onLogin: () => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      onLogin();
    } catch (err: any) {
      setError(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '2rem', textAlign: 'center' }}>
          ERP Login
        </h2>
        {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="admin@example.com" />
          </div>
          <div className="form-group mb-6">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />
          </div>
          <button type="submit" className="btn btn-primary w-full">Sign In</button>
        </form>
      </div>
    </div>
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("token"));

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/challans/new" element={<CreateChallan />} />
          <Route path="*" element={
            <div className="animate-fade-in">
              <h1>Page Not Found</h1>
              <p style={{ color: 'var(--text-muted)' }}>The page you are looking for does not exist.</p>
            </div>
          } />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}