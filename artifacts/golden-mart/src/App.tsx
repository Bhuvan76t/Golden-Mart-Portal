import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Products from "@/pages/products/index";
import ProductDetail from "@/pages/products/detail";
import Cart from "@/pages/cart";
import Wishlist from "@/pages/wishlist";
import Checkout from "@/pages/checkout";
import Orders from "@/pages/orders";
import OrderDetail from "@/pages/order-detail";
import Dashboard from "@/pages/dashboard";

import SellerDashboard from "@/pages/seller/dashboard";
import SellerProducts from "@/pages/seller/products";
import SellerProductForm from "@/pages/seller/product-form";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminOrders from "@/pages/admin/orders";
import AdminUsers from "@/pages/admin/users";
import AdminProducts from "@/pages/admin/products";
import AdminProductForm from "@/pages/admin/product-form";

const queryClient = new QueryClient();

// Route guards
function ProtectedRoute({ component: Component, role, ...rest }: any) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      setLocation("/login");
      return;
    }
    if (role && user.role !== role) {
      if (user.role === "ADMIN") setLocation("/admin");
      else if (user.role === "SELLER") setLocation("/seller");
      else setLocation("/");
    }
  }, [user, isLoading, role]);

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center">Loading...</div>;
  if (!user) return null;
  if (role && user.role !== role) return null;

  return <Component {...rest} />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/products" component={Products} />
        <Route path="/products/:id" component={ProductDetail} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        
        {/* User Protected Routes */}
        <Route path="/cart" component={() => <ProtectedRoute component={Cart} role="USER" />} />
        <Route path="/wishlist" component={() => <ProtectedRoute component={Wishlist} role="USER" />} />
        <Route path="/checkout" component={() => <ProtectedRoute component={Checkout} role="USER" />} />
        <Route path="/orders" component={() => <ProtectedRoute component={Orders} role="USER" />} />
        <Route path="/orders/:id" component={() => <ProtectedRoute component={OrderDetail} role="USER" />} />
        <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} role="USER" />} />

        {/* Seller Protected Routes */}
        <Route path="/seller" component={() => <ProtectedRoute component={SellerDashboard} role="SELLER" />} />
        <Route path="/seller/products" component={() => <ProtectedRoute component={SellerProducts} role="SELLER" />} />
        <Route path="/seller/products/new" component={() => <ProtectedRoute component={SellerProductForm} role="SELLER" />} />
        <Route path="/seller/products/:id/edit" component={() => <ProtectedRoute component={SellerProductForm} role="SELLER" />} />

        {/* Admin Protected Routes */}
        <Route path="/admin" component={() => <ProtectedRoute component={AdminDashboard} role="ADMIN" />} />
        <Route path="/admin/orders" component={() => <ProtectedRoute component={AdminOrders} role="ADMIN" />} />
        <Route path="/admin/users" component={() => <ProtectedRoute component={AdminUsers} role="ADMIN" />} />
        <Route path="/admin/products" component={() => <ProtectedRoute component={AdminProducts} role="ADMIN" />} />
        <Route path="/admin/products/:id/edit" component={() => <ProtectedRoute component={AdminProductForm} role="ADMIN" />} />

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
