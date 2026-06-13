import { Link } from "wouter";
import { useListAllOrders } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
  REFUND_REQUESTED: "bg-orange-100 text-orange-800 border-orange-200",
  REFUNDED: "bg-gray-100 text-gray-800 border-gray-200",
};

export default function AdminOrders() {
  const { data: orders, isLoading } = useListAllOrders();
  const [search, setSearch] = useState("");

  const filtered = orders?.filter(o =>
    String(o.id).includes(search) ||
    o.status.toLowerCase().includes(search.toLowerCase()) ||
    o.paymentMethod.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-2">All Orders</h1>
      <p className="text-muted-foreground mb-6">Manage and track all platform orders</p>

      <Input data-testid="input-search-orders" className="max-w-sm mb-6" placeholder="Search by order ID, status..." value={search} onChange={e => setSearch(e.target.value)} />

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : !filtered.length ? (
        <div className="text-center py-16 border rounded-xl">
          <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No orders found</p>
        </div>
      ) : (
        <div className="border rounded-xl overflow-hidden">
          <div className="grid grid-cols-5 gap-4 px-4 py-3 bg-muted/50 text-sm font-semibold text-muted-foreground">
            <span>Order ID</span>
            <span>Items</span>
            <span>Payment</span>
            <span>Status</span>
            <span className="text-right">Total</span>
          </div>
          {filtered.map((order, i) => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <div className={`grid grid-cols-5 gap-4 px-4 py-4 text-sm hover:bg-muted/30 transition-colors cursor-pointer ${i > 0 ? "border-t" : ""}`} data-testid={`order-row-${order.id}`}>
                <div>
                  <p className="font-semibold">#{order.id}</p>
                  <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <div>
                  <p>{order.items.length} item(s)</p>
                  <p className="text-xs text-muted-foreground line-clamp-1">{order.items[0]?.productName}</p>
                </div>
                <div>
                  <p>{order.paymentMethod}</p>
                  <p className="text-xs text-muted-foreground">{order.paymentStatus}</p>
                </div>
                <div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                    {order.status.replace("_", " ")}
                  </span>
                </div>
                <div className="text-right font-bold text-primary">₹{order.total.toLocaleString("en-IN")}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
      <p className="text-sm text-muted-foreground mt-4">{filtered.length} order(s) total</p>
    </div>
  );
}
