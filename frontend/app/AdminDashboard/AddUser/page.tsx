"use client";

import { useState, useEffect } from "react";
import "./adduser.css";
import {
  Plus, Pencil, Trash2, Eye, EyeOff,
  Building2, Building, Users, BookOpen,
  Hash, Mail, Phone, Shield, GraduationCap,
  Users2, Loader2, User, Lock, X,
} from "lucide-react";
import toast from "react-hot-toast";
import { getOrganizationsApi, createOrgUserApi, updateOrgUserApi, getOrgUsersByInstitutionApi, deleteOrgUserApi } from "@/api/organization.api";
import { getCoursesApi } from "@/api/course.api";
import { getSubGroupsByInstitutionApi } from "@/api/subgroup.api";
import { useAuth } from "@/context/AuthContext";

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  course: string;
  role: string;
  image?: string;
};

export default function AddUserPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role?.toLowerCase() === "superadmin";

  const [organizations, setOrganizations] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>("");
  const [selectedInstId, setSelectedInstId] = useState<string>("");
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [institutionType, setInstitutionType] = useState<string>("school");

  const [subgroups, setSubgroups] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [errors, setErrors] = useState<any>({});
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "", email: "", phone: "", role: "",
    course_id: "", subgroup_id: "", password: "", image: "", registerNo: "", academicYear: ""
  });

  // ── FETCH ────────────────────────────────
  useEffect(() => {
    const fetchOrgs = async () => {
      try { setOrganizations(await getOrganizationsApi()); }
      catch { toast.error("Failed to fetch organizations"); }
    };
    fetchOrgs();
  }, []);

  useEffect(() => {
    if (!isSuperAdmin && user && organizations.length > 0) {
      if (user.organization?.id) setSelectedOrgId(user.organization.id.toString());
    }
  }, [isSuperAdmin, user, organizations]);

  useEffect(() => {
    if (!isSuperAdmin && user && institutions.length > 0) {
      if (user.institution?.id) setSelectedInstId(user.institution.id.toString());
    }
  }, [isSuperAdmin, user, institutions]);

  useEffect(() => {
    if (selectedOrgId) {
      const org = organizations.find(o => o.id.toString() === selectedOrgId);
      setInstitutions(org?.institutions || []);
      setSelectedInstId("");
    } else {
      setInstitutions([]);
    }
  }, [selectedOrgId, organizations]);

  useEffect(() => {
    if (!selectedInstId) {
      setCourses([]);
      return;
    }
    const inst = institutions.find(i => i.id.toString() === selectedInstId);
    setInstitutionType(inst?.institutionType || "school");
    setCourses(inst?.courses || []);

    const fetchSubgroups = async () => {
      try { setSubgroups(await getSubGroupsByInstitutionApi(parseInt(selectedInstId))); }
      catch {}
    };

    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await getOrgUsersByInstitutionApi(parseInt(selectedInstId));
        setUsers((res.data || []).filter((u: any) => u.role !== "admin" && u.role !== "superadmin"));
        setPage(0);
      } catch { toast.error("Failed to fetch users"); }
      finally { setLoading(false); }
    };

    fetchSubgroups();
    fetchUsers();
  }, [selectedInstId, institutions]);

  // ── HELPERS ──────────────────────────────
  const getRolesByInstType = (type: string) => {
    if (type === "university") return [
      { id: "principal", label: "Dean / Principal" },
      { id: "hod",       label: "Head of Dept"    },
      { id: "professor", label: "Professor"        },
      { id: "student",   label: "Student"          },
    ];
    if (type === "bootcamp") return [
      { id: "instructor", label: "Instructor" },
      { id: "student",    label: "Student"    },
    ];
    return [
      { id: "principal", label: "Principal" },
      { id: "teacher",   label: "Teacher"   },
      { id: "student",   label: "Student"   },
    ];
  };

  const getHierarchyLabel = (type: string) => {
    if (form.subgroup_id) {
      const sg = subgroups.find(s => s.id.toString() === form.subgroup_id.toString());
      if (sg?.type) return sg.type.charAt(0).toUpperCase() + sg.type.slice(1);
    }
    if (subgroups.length > 0 && subgroups[0].type) {
      return subgroups[0].type.charAt(0).toUpperCase() + subgroups[0].type.slice(1);
    }
    return type === "university" ? "Department" : type === "bootcamp" ? "Batch" : "Grade";
  };

  const needsSubgroup = ["student", "teacher", "professor", "hod", "instructor"].includes(form.role);
  const needsCourse   = ["student", "teacher", "professor", "instructor"].includes(form.role);

  // ── HANDLERS ─────────────────────────────
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    let error = "";
    if (name === "email" && form.role !== "student") {
      if (!value) error = "Email required";
      else if (!/\S+@\S+\.\S+/.test(value)) error = "Invalid email format";
    }
    if (name === "phone") {
      if (!value) error = "Phone required";
      else if (!/^[0-9]*$/.test(value)) error = "Only numbers allowed";
      else if (value.length > 10) error = "Phone must be 10 digits";
    }
    if (name === "password" && value &&
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}/.test(value)) {
      error = "Min 8 chars (Upper, Lower, Number, Special)";
    }
    setErrors((prev: any) => ({ ...prev, [name]: error }));
  };

  const validate = () => {
    if (!form.role) return "Role is required";
    if (!form.name) return "Name required";
    if (form.role !== "student" && !/\S+@\S+\.\S+/.test(form.email)) return "Invalid email";
    if (form.role === "student" && !form.registerNo) return "Register number required";
    if (form.role === "student" && !form.academicYear) return "Academic year required";
    if (form.role !== "student" && !/^[0-9]{10}$/.test(form.phone)) return "Phone must be 10 digits";
    if (!editId && !form.password) return "Password required";
    if (form.password && !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}/.test(form.password)) return "Weak password";
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) { toast.error(err); return; }
    if (!selectedInstId) { toast.error("Please select an institution first"); return; }

    setSubmitting(true);
    try {
      const payload: any = {
        name: form.name,
        role: form.role,
        organization_id: parseInt(selectedOrgId),
        institution_id: parseInt(selectedInstId),
      };

      if (form.role === 'student') {
        payload.registerNo = form.registerNo;
        payload.academicYear = form.academicYear;
      } else {
        payload.email = form.email;
        payload.phone = form.phone;
      }

      if (form.course_id) payload.course_id = parseInt(form.course_id);
      if (form.subgroup_id) payload.subgroup_id = parseInt(form.subgroup_id);
      if (form.password) payload.password = form.password;

      if (editId) {
        await updateOrgUserApi(editId, payload);
        toast.success("User updated successfully");
      } else {
        await createOrgUserApi(payload);
        toast.success("User added successfully");
      }
      
      const res = await getOrgUsersByInstitutionApi(parseInt(selectedInstId));
      setUsers((res.data || []).filter((u: any) => u.role !== "admin" && u.role !== "superadmin"));

      setOpen(false);
      setEditId(null);
      setForm({ name: "", email: "", phone: "", role: "", course_id: "", subgroup_id: "", password: "", image: "", registerNo: "", academicYear: "" });
    } catch (e: any) {
      toast.error(e.message || "Failed to save user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: number) => {
    toast((t) => (
      <div style={{ padding: '4px' }}>
        <p style={{ margin: '0 0 12px', fontWeight: 500 }}>Are you sure you want to delete this user?</p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button
            onClick={() => toast.dismiss(t.id)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              background: 'var(--bg-input)',
              border: '1px solid var(--border)',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await deleteOrgUserApi(id);
                setUsers(prev => prev.filter(u => u.id !== id));
                toast.success("User deleted successfully");
              } catch (e: any) {
                toast.error(e.message || "Failed to delete user");
              }
            }}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              background: 'var(--danger)',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            Delete
          </button>
        </div>
      </div>
    ), { duration: 5000 });
  };

  const handleEdit = (u: User) => {
    setForm({
      name: u.name || "", email: u.email || "", phone: u.phone || "", role: u.role || "", registerNo: (u as any).registerNo || "",
      academicYear: (u as any).academicYear || "",
      course_id: (u as any).course_id?.toString() || "",
      subgroup_id: (u as any).subgroup_id?.toString() || "",
      password: "", image: u.image || "",
    });
    setEditId(u.id);
    setOpen(true);
  };

  const closeDrawer = () => {
    setOpen(false);
    setEditId(null);
    setErrors({});
    setForm({ name: "", email: "", phone: "", role: "", course_id: "", subgroup_id: "", password: "", image: "", registerNo: "", academicYear: "" });
  };

  const totalCount = users.length;
  const principalCount = users.filter(u => ['principal', 'dean'].includes(u.role?.toLowerCase())).length;
  const teacherCount = users.filter(u => ['teacher', 'professor', 'instructor'].includes(u.role?.toLowerCase())).length;
  const studentCount = users.filter(u => u.role?.toLowerCase() === 'student').length;
  const hodCount = users.filter(u => u.role?.toLowerCase() === 'hod').length;

  const paginatedUsers = users.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // ── RENDER ────────────────────────────────
  return (
    <div className="au-container">

      {/* ── HEADER ── */}
      <div className="au-header">
        <h2>User Management</h2>
        <button className="au-add-btn" onClick={() => setOpen(true)}>
          <Plus size={16} />
          Add User
        </button>
      </div>

      {/* ── STATS CARDS ── */}
      {selectedInstId && (
        <div className="au-stats-grid">
          <div className="au-stat-card">
            <div className="au-stat-icon" style={{ background: '#eef2fb', color: '#3b6fd4' }}>
              <Users size={20} />
            </div>
            <div className="au-stat-info">
              <h4>Total Users</h4>
              <p>{totalCount}</p>
            </div>
          </div>
          <div className="au-stat-card">
            <div className="au-stat-icon" style={{ background: '#fdf5e6', color: '#f59e0b' }}>
              <Building2 size={20} />
            </div>
            <div className="au-stat-info">
              <h4>{institutionType === 'school' ? 'Principals' : 'Deans / Principals'}</h4>
              <p>{principalCount}</p>
            </div>
          </div>
          <div className="au-stat-card">
            <div className="au-stat-icon" style={{ background: '#e6f4ea', color: '#10b981' }}>
              <BookOpen size={20} />
            </div>
            <div className="au-stat-info">
              <h4>{institutionType === 'school' ? 'Teachers' : (institutionType === 'bootcamp' ? 'Instructors' : 'Professors')}</h4>
              <p>{teacherCount}</p>
            </div>
          </div>
          <div className="au-stat-card">
            <div className="au-stat-icon" style={{ background: '#fce8f3', color: '#ec4899' }}>
              <GraduationCap size={20} />
            </div>
            <div className="au-stat-info">
              <h4>Students</h4>
              <p>{studentCount}</p>
            </div>
          </div>
          {hodCount > 0 && (
            <div className="au-stat-card">
              <div className="au-stat-icon" style={{ background: '#f3e8ff', color: '#8b5cf6' }}>
                <Users2 size={20} />
              </div>
              <div className="au-stat-info">
                <h4>HODs</h4>
                <p>{hodCount}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── DEPARTMENTS / SUBGROUPS ── */}
      {selectedInstId && subgroups.length > 0 && (
        <div className="au-dept-card">
          <div className="au-dept-header">
            <Hash size={16} />
            Institutional Structure
            <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', marginLeft: 'auto', background: 'var(--bg-surface)', padding: '4px 10px', borderRadius: '4px', border: '1px solid var(--border)' }}>
              {subgroups.length} Total Groups
            </span>
          </div>
          <div className="au-dept-list">
            {Object.entries(subgroups.reduce((acc: any, sg: any) => {
              const type = sg.type || 'Other';
              if (!acc[type]) acc[type] = [];
              acc[type].push(sg);
              return acc;
            }, {})).map(([type, group]: [string, any]) => {
              // Calculate aggregate counts for this type
              const typeUsers = users.filter(u => group.some((sg: any) => 
                Number(u.subgroup_id) === Number(sg.id) || 
                Number(u.sub_group_id) === Number(sg.id) || 
                Number(u.subgroup?.id) === Number(sg.id) || 
                Number(u.subGroup?.id) === Number(sg.id)
              ));
              const typeTCount = typeUsers.filter(u => ['teacher', 'professor', 'instructor'].includes(u.role?.toLowerCase())).length;
              const typeSCount = typeUsers.filter(u => u.role?.toLowerCase() === 'student').length;

              return (
                <div key={type} style={{ width: '100%', marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.8px' }}>
                      {type}s ({group.length})
                    </div>
                    <div style={{ height: '1px', flex: 1, background: 'var(--border)', opacity: 0.5 }}></div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 10 }}>
                      <span>{typeTCount} Staff</span>
                      <span>{typeSCount} Students</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {group.map((sg: any) => {
                      const sgUsers = users.filter(u => 
                        Number(u.subgroup_id) === Number(sg.id) || 
                        Number(u.sub_group_id) === Number(sg.id) || 
                        Number(u.subgroup?.id) === Number(sg.id) || 
                        Number(u.subGroup?.id) === Number(sg.id)
                      );
                      const tCount = sgUsers.filter(u => ['teacher', 'professor', 'instructor'].includes(u.role?.toLowerCase())).length;
                      const sCount = sgUsers.filter(u => u.role?.toLowerCase() === 'student').length;

                      return (
                        <div key={sg.id} className="au-dept-tag" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '12px 16px', gap: '8px', minWidth: '180px', flex: '1 1 200px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 16 }}>{sg.name}</div>
                            <div style={{ fontSize: 11, background: 'var(--accent-light)', color: 'var(--accent)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                              {tCount + sCount} Total
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 16, fontSize: 13.5, color: 'var(--text-muted)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <BookOpen size={13} style={{ color: 'var(--accent)' }} /> 
                              <strong style={{ color: 'var(--text-secondary)' }}>{tCount}</strong>
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <GraduationCap size={13} style={{ color: '#ec4899' }} /> 
                              <strong style={{ color: 'var(--text-secondary)' }}>{sCount}</strong>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── FILTER BAR ── */}
      <div className="au-filter-bar">
        <div className="au-select-wrap" style={{ minWidth: 220 }}>
          <label><Building size={14} /> Organization</label>
          <select
            value={selectedOrgId}
            onChange={e => setSelectedOrgId(e.target.value)}
            className={`au-select ${!isSuperAdmin ? "au-readonly" : ""}`}
            disabled={!isSuperAdmin}
          >
            <option value="">Select Organization</option>
            {organizations.map(org => (
              <option key={org.id} value={org.id}>{org.name}</option>
            ))}
          </select>
        </div>

        <div className="au-select-wrap" style={{ minWidth: 220 }}>
          <label><Building2 size={14} /> Institution</label>
          <select
            value={selectedInstId}
            onChange={e => setSelectedInstId(e.target.value)}
            disabled={!selectedOrgId || !isSuperAdmin}
            className={`au-select ${!isSuperAdmin ? "au-readonly" : ""}`}
          >
            <option value="">Select Institution</option>
            {institutions.map(inst => (
              <option key={inst.id} value={inst.id}>{inst.name} ({inst.institutionType})</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── TABLE ── */}
      <div className="au-card">
        <table className="au-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Full Name</th>
              <th>Email / Reg No.</th>
              <th>Dept/Grade</th>
              <th>Course Assigned</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8}>
                  <div className="au-empty-state">
                    <Loader2 size={28} className="animate-spin" style={{ color: "var(--accent)" }} />
                    <p>Loading users…</p>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <div className="au-empty-state">
                    <Users size={40} />
                    <p>No users found for this institution</p>
                  </div>
                </td>
              </tr>
            ) : paginatedUsers.map((u: any, i) => (
              <tr key={u.id} style={{ animationDelay: `${i * 40}ms` }}>
                <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{String(page * rowsPerPage + i + 1).padStart(2, "0")}</td>
                <td style={{ fontWeight: 600 }}>{u.name}</td>
                <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{u.role === 'student' ? (u.registerNo || '-') : (u.email || '-')}</td>
                <td style={{ fontSize: 12 }}>
                  {u.subGroup?.name || u.subgroup?.name || '-'}
                  {u.subGroup?.type && <span style={{ opacity: 0.5, marginLeft: 4, fontSize: 10 }}>({u.subGroup.type})</span>}
                </td>
                <td style={{ fontSize: 12 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {u.enrollments && u.enrollments.length > 0 ? (
                      u.enrollments.map((en: any) => (
                        <span key={en.id} className="tag-xxs" style={{ background: '#eef2ff', color: '#4f46e5', borderColor: '#c7d2fe', fontSize: '10px' }}>
                          {en.course?.course_name || 'Unknown Course'}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>-</span>
                    )}
                  </div>
                </td>
                <td><span className="tag-xxs">{u.role}</span></td>
                <td>
                  <span className="tag-xxs" style={
                    u.isActive !== false 
                      ? { background: '#eefbef', color: '#1a823b', borderColor: '#b5e8c1' } 
                      : { background: '#fbeef0', color: '#d12938', borderColor: '#f1acb2' }
                  }>
                    {u.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="au-actions">
                    <Pencil size={14} onClick={() => handleEdit(u)} />
                    <Trash2 size={14} onClick={() => handleDelete(u.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination Footer */}
        {users.length > 0 && (
          <div className="au-pagination">
            <div className="au-pagination-controls">
              <span>Rows per page:</span>
              <select value={rowsPerPage} onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(0); }}>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <div className="au-pagination-info">
              {page * rowsPerPage + 1}–{Math.min((page + 1) * rowsPerPage, users.length)} of {users.length}
            </div>
            <div className="au-pagination-actions">
              <button onClick={() => setPage(page - 1)} disabled={page === 0}>&lt;</button>
              <button onClick={() => setPage(page + 1)} disabled={(page + 1) * rowsPerPage >= users.length}>&gt;</button>
            </div>
          </div>
        )}
      </div>

      {/* ── DRAWER MODAL ── */}
      {open && (
        <div className="au-modal">
          <div className="au-modal-backdrop" onClick={closeDrawer} />

          <div className="au-modal-card">
            {/* Header */}
            <div className="au-drawer-header">
              <div className="au-drawer-title">
                {editId ? "Edit User" : "Add New User"}
                <span>{editId ? "Update existing user details" : "Fill in the details to create a user"}</span>
              </div>
              <button className="au-close-btn" onClick={closeDrawer}>
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Form */}
            <div className="au-form-scroll">

              {/* ── Org & Institution ── */}
              <div className="au-section-label">
                <Building size={11} /> Scope
              </div>
              <div className="au-form-grid">
                <div className="au-select-wrap">
                  <label><Building size={13} /> Organization</label>
                  <select
                    value={selectedOrgId}
                    onChange={e => setSelectedOrgId(e.target.value)}
                    className={`au-select ${!isSuperAdmin ? "au-readonly" : ""}`}
                    disabled={!isSuperAdmin}
                  >
                    <option value="">Select Organization</option>
                    {organizations.map(org => (
                      <option key={org.id} value={org.id}>{org.name}</option>
                    ))}
                  </select>
                </div>

                <div className="au-select-wrap">
                  <label><Building2 size={13} /> Institution</label>
                  <select
                    value={selectedInstId}
                    onChange={e => setSelectedInstId(e.target.value)}
                    disabled={!selectedOrgId || !isSuperAdmin}
                    className={`au-select ${!isSuperAdmin ? "au-readonly" : ""}`}
                  >
                    <option value="">Select Institution</option>
                    {institutions.map(inst => (
                      <option key={inst.id} value={inst.id}>{inst.name} ({inst.institutionType})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ── Role & Assignment ── */}
              <div className="au-section-label" style={{ marginTop: 24 }}>
                <Shield size={11} /> Role & Assignment
              </div>
              <div className="au-form-grid">
                <div className={`au-select-wrap ${!needsSubgroup && !needsCourse ? "au-full" : ""}`}>
                  <label><Users size={13} /> Select Role</label>
                  <select name="role" value={form.role} onChange={handleChange} className="au-select">
                    <option value="">Choose Role</option>
                    {getRolesByInstType(institutionType).map(r => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </div>

                {needsSubgroup && (
                  <div className="au-select-wrap">
                    <label><Hash size={13} /> {getHierarchyLabel(institutionType)}</label>
                    <select name="subgroup_id" value={form.subgroup_id} onChange={handleChange} className="au-select">
                      <option value="">Select {getHierarchyLabel(institutionType)}</option>
                      {subgroups.map(sg => (
                        <option key={sg.id} value={sg.id}>{sg.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {needsCourse && (
                  <div className={`au-select-wrap ${needsSubgroup ? "au-full" : ""}`}>
                    <label><BookOpen size={13} /> Select Course</label>
                    <select name="course_id" value={form.course_id} onChange={handleChange} className="au-select">
                      <option value="">Choose Course</option>
                      {courses.map(c => (
                        <option key={c.course_id} value={c.course_id}>{c.course_name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* ── Personal Info ── */}
              <div className="au-section-label" style={{ marginTop: 24 }}>
                <User size={11} /> Personal Info
              </div>
              <div className="au-form-grid">
                <div className="au-input-wrap au-full">
                  <label><User size={13} /> Full Name</label>
                  <input name="name" placeholder="e.g. John Doe" value={form.name} onChange={handleChange} />
                </div>

                {form.role !== 'student' ? (
                  <div className="au-input-wrap">
                    <label><Mail size={13} /> Email Address</label>
                    <input name="email" placeholder="john@example.com" value={form.email} onChange={handleChange} />
                    {errors.email && <p className="au-error">{errors.email}</p>}
                  </div>
                ) : (
                  <>
                    <div className="au-input-wrap">
                      <label><Hash size={13} /> Register Number</label>
                      <input name="registerNo" placeholder="e.g. REG123456" value={form.registerNo} onChange={handleChange} />
                      {errors.registerNo && <p className="au-error">{errors.registerNo}</p>}
                    </div>
                    <div className="au-select-wrap">
                      <label><GraduationCap size={13} /> Academic Year</label>
                      <select name="academicYear" value={form.academicYear} onChange={handleChange} className="au-select">
                        <option value="">Select Year</option>
                        {Array.from({ length: 2 }, (_, i) => {
                          const startYear = new Date().getFullYear() - i;
                          const academicStr = `${startYear}-${startYear + 1}`;
                          return <option key={academicStr} value={academicStr}>{academicStr}</option>;
                        })}
                      </select>
                      {errors.academicYear && <p className="au-error">{errors.academicYear}</p>}
                    </div>
                  </>
                )}

                {form.role !== 'student' && (
                  <div className="au-input-wrap">
                    <label><Phone size={13} /> Mobile Number</label>
                    <input name="phone" placeholder="10-digit number" value={form.phone} onChange={handleChange} />
                    {errors.phone && <p className="au-error">{errors.phone}</p>}
                  </div>
                )}
              </div>

              {/* ── Security ── */}
              <div className="au-section-label" style={{ marginTop: 24 }}>
                <Lock size={11} /> Security
              </div>
              <div className="au-form-grid">
                <div className="au-input-wrap au-full">
                  <label><Lock size={13} /> Password {editId && <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(leave blank to keep current)</span>}</label>
                  <div className="au-password-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Min 8 chars (Upper, Lower, Number, Special)"
                      value={form.password}
                      onChange={handleChange}
                    />
                    <span className="au-eye" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </span>
                  </div>
                  {errors.password && <p className="au-error">{errors.password}</p>}
                </div>
              </div>

            </div>

            {/* ── Footer Actions ── */}
            <div className="au-modal-actions">
              <button className="au-cancel" onClick={closeDrawer}>Cancel</button>
              <button className="au-submit" onClick={handleSubmit} disabled={submitting}>
                {submitting
                  ? <><Loader2 size={15} className="animate-spin" /> Saving…</>
                  : editId ? "Update User" : "Create User"
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}