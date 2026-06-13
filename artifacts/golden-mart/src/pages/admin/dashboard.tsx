import { Link } from "wouter";
import { useGetAdminStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Users, Package, ShoppingBag, TrendingUp, Clock, ChevronRight } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetAdminStats();

  const cards = [
    { label: "Total Users", value: stats?.totalUsers, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Total Products", value: stats?.totalProducts, icon: Package, color: "text-purple-600 bg-purple-50" },
    { label: "Total Orders", value: stats?.totalOrders, icon: ShoppingBag, color: "text-orange-600 bg-orange-50" },
    { label: "Total Revenue", value: stats ? `₹${stats.totalRevenue.toLocaleString("en-IN")}` : null, icon: TrendingUp, color: "text-green-600 bg-green-50" },
    { label: "Sellers", value: stats?.totalSellers, icon: Users, color: "text-indigo-600 bg-indigo-50" },
    { label: "Pending Orders", value: stats?.pendingOrders, icon: Clock, color: "text-red-600 bg-red-50" },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
      <p className="text-muted-foreground mb-8">Platform overview and management</p>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-6">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              {isLoading ? <Skeleton className="h-8 w-20 mb-1" /> : (
                <p className="text-2xl font-bold" data-testid={`stat-${label.toLowerCase().replace(/ /g, "-")}`}>{value ?? 0}</p>
              )}
              <p className="text-sm text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <Link href="/admin/orders" className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-6 w-6 text-primary" />
                <div>
                  <p className="font-semibold">Manage Orders</p>
                  <p className="text-sm text-muted-foreground">View and manage all orders</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <Link href="/admin/users" className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Users className="h-6 w-6 text-primary" />
                <div>
                  <p className="font-semibold">Manage Users</p>
                  <p className="text-sm text-muted-foreground">View all registered users</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <Link href="/admin/products" className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Package className="h-6 w-6 text-primary" />
                <div>
                  <p className="font-semibold">Manage Products</p>
                  <p className="text-sm text-muted-foreground">Edit or delete any product</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/orders">View all <ChevronRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
          ) : !stats?.recentOrders?.length ? (
            <p className="text-muted-foreground text-sm text-center py-4">No orders yet</p>
          ) : (
            <div className="space-y-2">
              {stats.recentOrders.map(order => (
                <Link key={order.id} href={`/orders/${order.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors cursor-pointer" data-testid={`admin-order-${order.id}`}>
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-medium text-sm">Order #{order.id}</p>
                        <p className="text-xs text-muted-foreground">{order.items.length} item(s) · {new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                        {order.status}
                      </span>
                      <p className="font-bold text-sm text-primary">₹{order.total.toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
