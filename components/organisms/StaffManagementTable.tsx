"use client";

import { Metric,EmptyState } from "@/components/ui/WorkspaceUI";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { UserPlus,Users,ShieldCheck,Search,UserCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { auth } from "@/lib/firebase";
import { onAllUsersSnapshot, setUserActive } from "@/lib/users";
import { useAuth } from "@/components/providers/AuthProvider";
import type { AppUser } from "@/types/user";

function generateTempPassword(): string {
  return Math.random().toString(36).slice(-6) + Math.floor(Math.random() * 10);
}

export function StaffManagementTable() {
  const { appUser: currentUser, businessId } = useAuth();
  const [staff, setStaff] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,setSearch]=useState("");
  const filtered=staff.filter(u=>[u.displayName,u.email,u.role].some(v=>String(v??"").toLowerCase().includes(search.trim().toLowerCase())));
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [createdCreds, setCreatedCreds] = useState<{ email: string; password: string } | null>(null);
  const [togglingUid, setTogglingUid] = useState<string | null>(null);

  useEffect(() => {
    if (!businessId) return;
    const unsub = onAllUsersSnapshot(businessId, (data) => {
      setStaff(data);
      setLoading(false);
    });
    return () => unsub();
  }, [businessId]);

  async function handleInvite(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required.");
      return;
    }

    setInviting(true);
    const tempPassword = generateTempPassword();
    try {
      const idToken = await auth.currentUser?.getIdToken();
      const res = await fetch("/api/staff/create", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), tempPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Failed to create staff account.");

      setCreatedCreds({ email: email.trim(), password: tempPassword });
      setName("");
      setEmail("");
      toast.success("Staff account created.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create staff account.");
    } finally {
      setInviting(false);
    }
  }

  async function handleToggleActive(user: AppUser) {
    setTogglingUid(user.uid);
    try {
      await setUserActive(user.uid, !user.active);
      toast.success(`${user.displayName} ${user.active ? "deactivated" : "activated"}.`);
    } catch {
      toast.error("Failed to update account status.");
    } finally {
      setTogglingUid(null);
    }
  }

  function closeInviteModal() {
    setInviteOpen(false);
    setCreatedCreds(null);
  }

  return (
    <div>
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3"><Metric label="Team accounts" value={loading?"—":staff.length} icon={<Users className="h-4 w-4"/>}/><Metric label="Active accounts" value={loading?"—":staff.filter(u=>u.active).length} icon={<UserCheck className="h-4 w-4"/>} tone="success"/><Metric label="Owners" value={loading?"—":staff.filter(u=>u.role==="owner").length} icon={<ShieldCheck className="h-4 w-4"/>}/></div>
      <div className="biz-surface mb-4 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"><div><h2 className="font-semibold">People in your workspace</h2><p className="mt-1 text-xs text-text-secondary">{filtered.length} matching accounts</p></div><div className="flex w-full flex-wrap items-center gap-2 sm:w-auto"><div className="relative min-w-0 flex-1 sm:w-64"><Search className="pointer-events-none absolute left-3 top-4 h-4 w-4 text-text-secondary"/><Input aria-label="Search team" placeholder="Search name or email" className="pl-9" value={search} onChange={e=>setSearch(e.target.value)}/></div><Button onClick={()=>setInviteOpen(true)}><UserPlus className="h-4 w-4"/>Add staff</Button></div></div>
      {loading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 w-full animate-pulse rounded-lg bg-slate-200/60" />
          ))}
        </div>
      ) : filtered.length===0 ? <div className="biz-surface"><EmptyState title="No matching accounts" description="Try another search or create a staff account."/></div> : (
        <div className="grid gap-3 2xl:grid-cols-2">
          {filtered.map((user) => (
            <Card key={user.uid} className="flex min-w-0 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-sm font-bold text-violet">{(user.displayName||user.email||"?").slice(0,1).toUpperCase()}</span><div className="min-w-0">
                <p className="truncate font-semibold text-text-primary">
                  {user.displayName}
                  {user.uid === currentUser?.uid && <span className="ml-1.5 text-xs text-text-secondary">(you)</span>}
                </p>
                <p className="mt-1 truncate text-xs text-text-secondary">{user.email}</p>
              </div></div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium capitalize text-violet-dark">
                  {user.role}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.active ? "bg-success-50 text-success" : "bg-slate-100 text-text-secondary"}`}
                >
                  {user.active ? "Active" : "Deactivated"}
                </span>
                {user.role !== "owner" && (
                  <Button
                    size="sm"
                    variant={user.active ? "secondary" : "success"}
                    loading={togglingUid === user.uid}
                    onClick={() => handleToggleActive(user)}
                  >
                    {user.active ? "Deactivate" : "Activate"}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={inviteOpen} onClose={closeInviteModal} title="Add staff account">
        {createdCreds ? (
          <div>
            <p className="text-sm text-text-secondary">
              Share these credentials with your staff member. They should log in and can be reminded to change
              their password later.
            </p>
            <div className="mt-4 space-y-2 break-all rounded-xl border border-border bg-slate-50 p-4 font-mono text-sm">
              <p>Email: {createdCreds.email}</p>
              <p>Temp password: {createdCreds.password}</p>
            </div>
            <Button fullWidth className="mt-5" onClick={closeInviteModal}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleInvite} className="space-y-4">
            <Input label="Staff name" required value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="text-xs text-text-secondary">
              A temporary password will be generated automatically — you&apos;ll see it after creating the account.
            </p>
            <Button type="submit" fullWidth loading={inviting}>
              Create staff account
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
