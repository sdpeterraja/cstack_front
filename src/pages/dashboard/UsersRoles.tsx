import { useState, useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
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
import { Shield, Plus, Trash2, Mail, Image as ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface OrgUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

export default function UsersRoles() {
  const { user, updateUser } = useAuth();
  const [users, setUsers] = useState<OrgUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("editor");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.role === 'admin' || user?.role === 'owner';

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.getOrganizationUsers();
      if (response.success) {
        setUsers(response.data);
      }
    } catch (error) {
      toast.error("Failed to load organization users");
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async () => {
    if (!newEmail || !newName) {
      toast.error("Please enter email and name");
      return;
    }
    
    try {
      setInviting(true);
      const response = await api.inviteOrganizationUser({
        name: newName,
        email: newEmail,
        role: newRole
      });
      
      if (response.success) {
        setUsers([...users, response.data]);
        setNewEmail("");
        setNewName("");
        toast.success("User invited successfully!");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to invite user");
    } finally {
      setInviting(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (user?.id === id) {
      toast.error("You cannot revoke your own access.");
      return;
    }
    
    try {
      const response = await api.revokeOrganizationUser(id);
      if (response.success) {
        setUsers(users.filter((u) => u.id !== id));
        toast.success("User access revoked.");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to revoke user");
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo image must be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64String = event.target?.result as string;
      
      try {
        setUploadingLogo(true);
        const response = await api.updateOrganizationLogo(base64String);
        if (response.success) {
          updateUser({ organizationLogo: base64String });
          toast.success("Organization logo updated successfully");
        }
      } catch (error: any) {
        toast.error(error.message || "Failed to update organization logo");
      } finally {
        setUploadingLogo(false);
      }
    };
    reader.readAsDataURL(file);
  };

  if (user && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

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
        {/* Left: Invite Collaborators & Logo Settings */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card h-fit space-y-4">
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
                  <option value="owner">Owner</option>
                  <option value="manager">Manager</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
              <Button
                onClick={handleInvite}
                disabled={inviting}
                className="w-full bg-primary text-white hover:brightness-110 shadow-lg shadow-primary/10 rounded-xl font-bold text-xs py-2.5 flex items-center justify-center gap-1"
              >
                {inviting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Invite Team Member
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card h-fit space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <ImageIcon className="h-4 w-4 text-slate-400" />
              Organization Logo
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {user?.organizationLogo ? (
                    <img src={user.organizationLogo} alt="Org Logo" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-slate-300" />
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-700">Custom Logo</p>
                  <p className="text-[10px] text-slate-500">Max size 2MB (JPG/PNG). This will update for all users in the organization.</p>
                </div>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                onChange={handleLogoUpload}
              />
              <Button
                variant="outline"
                disabled={uploadingLogo}
                onClick={() => fileInputRef.current?.click()}
                className="w-full text-xs font-bold"
              >
                {uploadingLogo ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Upload New Logo
              </Button>
            </div>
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

            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
              </div>
            ) : (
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
                      <TableCell className="font-bold text-xs text-slate-600 capitalize">{u.role}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          u.status === "Active" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                        }`}>
                          {u.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {u.role !== "owner" && user?.id !== u.id && (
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
