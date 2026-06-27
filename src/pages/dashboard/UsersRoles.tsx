import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Shield, Plus, UserCheck, Trash2, Mail, Edit } from "lucide-react";
import { toast } from "sonner";

export default function UsersRoles() {
  const [users, setUsers] = useState([
    { id: "1", name: "John Doe", email: "john.doe@example.com", role: "Owner", status: "Active" },
    { id: "2", name: "Jane Smith", email: "jane.smith@example.com", role: "Manager", status: "Active" },
    { id: "3", name: "Robert Brown", email: "robert.brown@example.com", role: "Editor", status: "Active" },
  ]);

  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("Editor");

  const handleInvite = () => {
    if (!newEmail || !newName) {
      toast.error("Please enter email and name");
      return;
    }
    setUsers([
      ...users,
      {
        id: `user-${Date.now()}`,
        name: newName,
        email: newEmail,
        role: newRole,
        status: "Invited",
      },
    ]);
    setNewEmail("");
    setNewName("");
    toast.success("Invitation dispatched successfully!");
  };

  const handleRevoke = (id: string) => {
    if (id === "1") {
      toast.error("The owner role cannot be revoked.");
      return;
    }
    setUsers(users.filter((u) => u.id !== id));
    toast.success("User access revoked.");
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Users & Roles</h1>
        <p className="text-slate-500 mt-1 font-medium">
          Manage team member dashboard access, invite collaborators, and adjust role permission settings.
        </p>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Left: Invite Collaborators */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-100 bg-white p-5 shadow-card h-fit space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <Mail className="h-4 w-4 text-slate-400" />
            Invite Collaborator
          </h3>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="inv-name" className="text-[10px] font-bold text-slate-400">Name</Label>
              <Input
                id="inv-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Jane Smith"
                className="rounded-xl text-xs font-medium"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="inv-email" className="text-[10px] font-bold text-slate-400">Email Address</Label>
              <Input
                id="inv-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="colleague@domain.com"
                className="rounded-xl text-xs font-medium"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="inv-role" className="text-[10px] font-bold text-slate-400">Role Permission</Label>
              <select
                id="inv-role"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
              >
                <option value="Manager">Manager</option>
                <option value="Editor">Editor</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <Button
              onClick={handleInvite}
              className="w-full bg-primary text-white hover:brightness-110 shadow-lg shadow-primary/10 rounded-xl font-bold text-xs py-2.5 flex items-center justify-center gap-1"
            >
              <Plus className="h-4 w-4" />
              Invite Team Member
            </Button>
          </div>
        </div>

        {/* Right: User Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Active Team Members</h3>
                <p className="text-xs text-slate-400 mt-1 font-medium">Dashboard users and invitation statuses</p>
              </div>
              <Shield className="h-5 w-5 text-primary" />
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User Details</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div>
                        <p className="font-bold text-slate-800 text-xs">{u.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{u.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="font-bold text-xs text-slate-600">{u.role}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        u.status === "Active" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                      }`}>
                        {u.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {u.id !== "1" && (
                        <button
                          onClick={() => handleRevoke(u.id)}
                          className="text-slate-300 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
