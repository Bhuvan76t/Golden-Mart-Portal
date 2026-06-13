import { useListAllUsers } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Users } from "lucide-react";

const ROLE_COLORS: Record<string, string> = {
  ADMIN: "bg-red-100 text-red-800 border-red-200",
  SELLER: "bg-blue-100 text-blue-800 border-blue-200",
  USER: "bg-green-100 text-green-800 border-green-200",
};

export default function AdminUsers() {
  const { data: users, isLoading } = useListAllUsers();
  const [search, setSearch] = useState("");

  const filtered = users?.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <h1 className="text-3xl font-bold mb-2">All Users</h1>
      <p className="text-muted-foreground mb-6">Manage platform users</p>

      <Input data-testid="input-search-users" className="max-w-sm mb-6" placeholder="Search by name, email, role..." value={search} onChange={e => setSearch(e.target.value)} />

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : !filtered.length ? (
        <div className="text-center py-16 border rounded-xl">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No users found</p>
        </div>
      ) : (
        <div className="border rounded-xl overflow-hidden">
          <div className="grid grid-cols-4 gap-4 px-4 py-3 bg-muted/50 text-sm font-semibold text-muted-foreground">
            <span>Name</span>
            <span>Email</span>
            <span>Phone</span>
            <span>Role</span>
          </div>
          {filtered.map((user, i) => (
            <div key={user.id} className={`grid grid-cols-4 gap-4 px-4 py-4 text-sm ${i > 0 ? "border-t" : ""}`} data-testid={`user-row-${user.id}`}>
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-xs text-muted-foreground">ID: {user.id}</p>
              </div>
              <p className="text-muted-foreground truncate">{user.email}</p>
              <p className="text-muted-foreground">{user.phone ?? "—"}</p>
              <div>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${ROLE_COLORS[user.role] ?? ""}`}>
                  {user.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="text-sm text-muted-foreground mt-4">{filtered.length} user(s) total</p>
    </div>
  );
}
