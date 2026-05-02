import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";

import { AppSettingsProvider } from "@/contexts/AppSettingsContext";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { CompareProvider } from "@/contexts/CompareContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { AdminAuthProvider } from "@/contexts/AdminAuthContext";
import { ProductsProvider } from "@/contexts/ProductsContext";
import { OrdersProvider } from "@/contexts/OrdersContext";
import { StoreContentProvider } from "@/contexts/StoreContentContext";

import { Layout } from "@/components/layout/Layout";

import { HomePage } from "@/pages/Home";
import { CategoryPage } from "@/pages/Category";
import { ProductPage } from "@/pages/Product";
import { CartPage } from "@/pages/Cart";
import { CheckoutPage } from "@/pages/Checkout";
import { WishlistPage } from "@/pages/Wishlist";
import { ComparePage } from "@/pages/Compare";
import { LoginPage } from "@/pages/Login";
import { RegisterPage } from "@/pages/Register";
import { VerifyEmailPage } from "@/pages/VerifyEmail";
import { AccountPage } from "@/pages/Account";
import { SearchPage } from "@/pages/Search";
import { DealsPage } from "@/pages/Deals";
import { BlogPage } from "@/pages/Blog";
import { BlogPostPage } from "@/pages/BlogPost";
import { AboutPage, ContactPage, ShippingPage, WarrantyPage, PrivacyPage, TermsPage } from "@/pages/Static";

import { AdminLoginPage } from "@/pages/admin/AdminLogin";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import { AdminDashboard } from "@/pages/admin/Dashboard";
import { AdminProductsPage } from "@/pages/admin/Products";
import { AdminBulkImportPage } from "@/pages/admin/BulkImport";
import { AdminOrdersPage } from "@/pages/admin/Orders";
import {
  AdminCategoriesPage, AdminCustomersPage, AdminCouponsPage,
  AdminBannersPage, AdminBlogPage, AdminSettingsPage,
} from "@/pages/admin/Misc";

import NotFound from "@/pages/not-found";

const ScrollToTop = () => {
  const [loc] = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [loc]);
  return null;
};

const Router = () => {
  const [loc] = useLocation();
  const isAdmin = loc.startsWith("/admin");

  if (isAdmin) {
    return (
      <Switch>
        <Route path="/admin/login" component={AdminLoginPage} />
        <Route path="/admin">{() => <AdminLayout><AdminDashboard /></AdminLayout>}</Route>
        <Route path="/admin/products">{() => <AdminLayout><AdminProductsPage /></AdminLayout>}</Route>
        <Route path="/admin/import">{() => <AdminLayout><AdminBulkImportPage /></AdminLayout>}</Route>
        <Route path="/admin/orders">{() => <AdminLayout><AdminOrdersPage /></AdminLayout>}</Route>
        <Route path="/admin/customers">{() => <AdminLayout><AdminCustomersPage /></AdminLayout>}</Route>
        <Route path="/admin/categories">{() => <AdminLayout><AdminCategoriesPage /></AdminLayout>}</Route>
        <Route path="/admin/coupons">{() => <AdminLayout><AdminCouponsPage /></AdminLayout>}</Route>
        <Route path="/admin/banners">{() => <AdminLayout><AdminBannersPage /></AdminLayout>}</Route>
        <Route path="/admin/blog">{() => <AdminLayout><AdminBlogPage /></AdminLayout>}</Route>
        <Route path="/admin/settings">{() => <AdminLayout><AdminSettingsPage /></AdminLayout>}</Route>
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Layout>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/category/:slug" component={CategoryPage} />
        <Route path="/product/:slug" component={ProductPage} />
        <Route path="/cart" component={CartPage} />
        <Route path="/checkout" component={CheckoutPage} />
        <Route path="/wishlist" component={WishlistPage} />
        <Route path="/compare" component={ComparePage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/register" component={RegisterPage} />
        <Route path="/verify-email" component={VerifyEmailPage} />
        <Route path="/account" component={AccountPage} />
        <Route path="/search" component={SearchPage} />
        <Route path="/deals" component={DealsPage} />
        <Route path="/blog" component={BlogPage} />
        <Route path="/blog/:slug" component={BlogPostPage} />
        <Route path="/about" component={AboutPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/shipping" component={ShippingPage} />
        <Route path="/warranty" component={WarrantyPage} />
        <Route path="/privacy" component={PrivacyPage} />
        <Route path="/terms" component={TermsPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppSettingsProvider>
          <AuthProvider>
            <AdminAuthProvider>
              <StoreContentProvider>
                <ProductsProvider>
                  <OrdersProvider>
                    <CartProvider>
                      <WishlistProvider>
                        <CompareProvider>
                          <ScrollToTop />
                          <Router />
                          <Toaster />
                        </CompareProvider>
                      </WishlistProvider>
                    </CartProvider>
                  </OrdersProvider>
                </ProductsProvider>
              </StoreContentProvider>
            </AdminAuthProvider>
          </AuthProvider>
        </AppSettingsProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
