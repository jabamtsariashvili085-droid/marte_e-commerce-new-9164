import { Route, Switch, useLocation, Redirect } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/Navbar";
import CartDrawer from "./components/CartDrawer";
import SearchOverlay from "./components/SearchOverlay";
import Index from "./pages/index";
import Products from "./pages/products";
import ProductDetail from "./pages/product-detail";
import Checkout from "./pages/checkout";
import AdminOverview from "./pages/admin/index";
import Inventory from "./pages/admin/inventory";
import Orders from "./pages/admin/orders";
import Analytics from "./pages/admin/analytics";
import Settings from "./pages/admin/settings";
import Accounting from "./pages/admin/accounting";
import Content from "./pages/admin/content";
import Reviews from "./pages/admin/reviews";
import ImportExport from "./pages/admin/import-export";
import ActivityLog from "./pages/admin/activity-log";
import UsersRoles from "./pages/admin/users";
import CustomersPage from "./pages/admin/customers";
import NotificationsPage from "./pages/admin/notifications";
import PromotionsPage from "./pages/admin/promotions";
import DeliveryPage from "./pages/admin/delivery";
import MarketplacePage from "./pages/admin/marketplace";
import POS from "./pages/pos";
import SignIn from "./pages/sign-in";
import { useSession } from "./lib/auth-client";

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <Redirect to="/sign-in" />;
  }

  return <>{children}</>;
}

const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

function Layout() {
  const [location] = useLocation();
  const isFullscreen = location.startsWith('/admin') || location === '/pos' || location === '/sign-in';

  return (
    <>
      {!isFullscreen && <Navbar />}
      <CartDrawer />
      <SearchOverlay />
      <AnimatePresence mode="wait">
        <motion.div
          key={location}
          variants={pageTransition}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.18, ease: "easeOut" }}
          style={{ height: isFullscreen ? '100%' : undefined }}
        >
          <Switch>
            <Route path="/sign-in" component={SignIn} />
            <Route path="/" component={Index} />
            <Route path="/products" component={Products} />
            <Route path="/product/:id" component={ProductDetail} />
            <Route path="/checkout" component={Checkout} />
            <Route path="/admin">
              <AdminGuard><AdminOverview /></AdminGuard>
            </Route>
            <Route path="/admin/inventory">
              <AdminGuard><Inventory /></AdminGuard>
            </Route>
            <Route path="/admin/orders">
              <AdminGuard><Orders /></AdminGuard>
            </Route>
            <Route path="/admin/analytics">
              <AdminGuard><Analytics /></AdminGuard>
            </Route>
            <Route path="/admin/accounting">
              <AdminGuard><Accounting /></AdminGuard>
            </Route>
            <Route path="/admin/customers">
              <AdminGuard><CustomersPage /></AdminGuard>
            </Route>
            <Route path="/admin/delivery">
              <AdminGuard><DeliveryPage /></AdminGuard>
            </Route>
            <Route path="/admin/promotions">
              <AdminGuard><PromotionsPage /></AdminGuard>
            </Route>
            <Route path="/admin/notifications">
              <AdminGuard><NotificationsPage /></AdminGuard>
            </Route>
            <Route path="/admin/content">
              <AdminGuard><Content /></AdminGuard>
            </Route>
            <Route path="/admin/reviews">
              <AdminGuard><Reviews /></AdminGuard>
            </Route>
            <Route path="/admin/import-export">
              <AdminGuard><ImportExport /></AdminGuard>
            </Route>
            <Route path="/admin/marketplace">
              <AdminGuard><MarketplacePage /></AdminGuard>
            </Route>
            <Route path="/admin/activity-log">
              <AdminGuard><ActivityLog /></AdminGuard>
            </Route>
            <Route path="/admin/users">
              <AdminGuard><UsersRoles /></AdminGuard>
            </Route>
            <Route path="/admin/settings">
              <AdminGuard><Settings /></AdminGuard>
            </Route>
            <Route path="/pos">
              <AdminGuard><POS /></AdminGuard>
            </Route>
            <Route>
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <h1 className="font-display font-black text-6xl gradient-text mb-4">404</h1>
                  <p className="text-muted-foreground mb-6">გვერდი ვერ მოიძებნა</p>
                  <a href="/" className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold inline-block">
                    მთავარი გვერდი
                  </a>
                </div>
              </div>
            </Route>
          </Switch>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function App() {
  return (
    <Provider>
      <Layout />
      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
