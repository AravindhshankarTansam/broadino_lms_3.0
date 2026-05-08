"use client";

import React, { useState, useEffect } from "react";
import "./assigncourse.css";
import {
  Building2,
  Building,
  BookOpen,
  Users,
  Calendar,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import { 
  getOrganizationsApi, 
  bulkCourseAssignmentApi,
  getOrgUsersByInstitutionApi
} from "@/api/organization.api";
import { getSubGroupsByInstitutionApi } from "@/api/subgroup.api";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

export default function AssignCoursePage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role?.toLowerCase() === "superadmin";

  const [organizations, setOrganizations] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>("");
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [selectedInstId, setSelectedInstId] = useState<string>("");
  
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  
  const [subgroups, setSubgroups] = useState<any[]>([]);
  const [selectedGrades, setSelectedGrades] = useState<string[]>([]);
  
  const [expiresAt, setExpiresAt] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [fetchingUsers, setFetchingUsers] = useState(false);

  // ── FETCH INITIAL DATA ──────────────────
  useEffect(() => {
    const fetchOrgs = async () => {
      try {
        const data = await getOrganizationsApi();
        setOrganizations(data);
        
        if (!isSuperAdmin && user?.organization?.id) {
          setSelectedOrgId(user.organization.id.toString());
        }
      } catch (err) {
        toast.error("Failed to fetch organizations");
      }
    };
    fetchOrgs();
  }, [isSuperAdmin, user]);

  // ── HANDLE ORG CHANGE ────────────────────
  useEffect(() => {
    if (selectedOrgId) {
      const org = organizations.find(o => o.id.toString() === selectedOrgId);
      setInstitutions(org?.institutions || []);
      
      if (!isSuperAdmin && user?.institution?.id) {
        setSelectedInstId(user.institution.id.toString());
      } else {
        setSelectedInstId("");
      }
    } else {
      setInstitutions([]);
      setSelectedInstId("");
    }
  }, [selectedOrgId, organizations, isSuperAdmin, user]);

  // ── HANDLE INST CHANGE ───────────────────
  useEffect(() => {
    if (selectedInstId) {
      const inst = institutions.find(i => i.id.toString() === selectedInstId);
      setCourses(inst?.courses || []);
      
      const fetchSubgroups = async () => {
        setLoading(true);
        try {
          const data = await getSubGroupsByInstitutionApi(parseInt(selectedInstId));
          setSubgroups(data);
        } catch (err) {
          toast.error("Failed to fetch departments/grades");
        } finally {
          setLoading(false);
        }
      };
      const fetchUsers = async () => {
        setFetchingUsers(true);
        try {
          const res = await getOrgUsersByInstitutionApi(parseInt(selectedInstId));
          setUsers(res.data || []);
        } catch (err) {
          console.error("Failed to fetch users");
        } finally {
          setFetchingUsers(false);
        }
      };

      fetchSubgroups();
      fetchUsers();
    } else {
      setCourses([]);
      setSubgroups([]);
      setUsers([]);
      setSelectedCourseId("");
      setSelectedGrades([]);
    }
  }, [selectedInstId, institutions]);

  // ── HELPERS ──────────────────────────────
  const toggleGrade = (gradeName: string) => {
    setSelectedGrades(prev => 
      prev.includes(gradeName) 
        ? prev.filter(g => g !== gradeName) 
        : [...prev, gradeName]
    );
  };

  const handleSelectAll = () => {
    if (selectedGrades.length === subgroups.length) {
      setSelectedGrades([]);
    } else {
      setSelectedGrades(subgroups.map(sg => sg.name));
    }
  };

  // ── SUBMIT ───────────────────────────────
  const handleSubmit = async () => {
    if (!selectedOrgId || !selectedInstId || !selectedCourseId || selectedGrades.length === 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        organization_id: parseInt(selectedOrgId),
        institution_id: parseInt(selectedInstId),
        course_id: parseInt(selectedCourseId),
        grades: selectedGrades,
        expiresAt: expiresAt || null
      };

      await bulkCourseAssignmentApi(payload);
      toast.success(`Course successfully assigned to ${selectedGrades.length} groups!`);
      
      // Reset selections
      setSelectedCourseId("");
      setSelectedGrades([]);
      setExpiresAt("");
    } catch (err: any) {
      toast.error(err.message || "Failed to assign courses");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ac-container">
      <div className="ac-header">
        <h2>Assign Course to Groups</h2>
        <p>Bulk assign learning materials to entire departments or grade levels.</p>
      </div>

      <div className="ac-grid">
        <div className="ac-card">
          <div className="ac-card__title">
            <ShieldCheck size={18} /> Assignment Scope
          </div>

          <div className="ac-form-group">
            <label><Building size={14} /> Organization</label>
            <select 
              className={`ac-select ${!isSuperAdmin ? "readonly" : ""}`}
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              disabled={!isSuperAdmin}
            >
              <option value="">Select Organization</option>
              {organizations.map(org => (
                <option key={org.id} value={org.id}>{org.name}</option>
              ))}
            </select>
          </div>

          <div className="ac-form-group">
            <label><Building2 size={14} /> Institution</label>
            <select 
              className={`ac-select ${!isSuperAdmin && user?.institution ? "readonly" : ""}`}
              value={selectedInstId}
              onChange={(e) => setSelectedInstId(e.target.value)}
              disabled={!selectedOrgId || (!isSuperAdmin && !!user?.institution)}
            >
              <option value="">Select Institution</option>
              {institutions.map(inst => (
                <option key={inst.id} value={inst.id}>{inst.name}</option>
              ))}
            </select>
          </div>

          <div className="ac-form-group">
            <label><BookOpen size={14} /> Select Course</label>
            <select 
              className="ac-select"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              disabled={!selectedInstId}
            >
              <option value="">Choose Course to Assign</option>
              {courses.map(course => (
                <option key={course.course_id} value={course.course_id}>{course.course_name}</option>
              ))}
            </select>
          </div>

          <div className="ac-form-group">
            <label><Calendar size={14} /> Expiry Date (Optional)</label>
            <input 
              type="datetime-local" 
              className="ac-input"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>

          {selectedCourseId && selectedGrades.length > 0 && (
            <div className="ac-summary">
              <h4>Summary</h4>
              <p>
                Assigning <strong>{courses.find(c => c.course_id.toString() === selectedCourseId)?.course_name}</strong> to 
                <strong> {selectedGrades.length}</strong> {selectedGrades.length === 1 ? 'group' : 'groups'}.
              </p>
            </div>
          )}

          <button 
            className="ac-submit-btn"
            onClick={handleSubmit}
            disabled={submitting || !selectedCourseId || selectedGrades.length === 0}
          >
            {submitting ? (
              <><Loader2 size={18} className="animate-spin" /> Assigning...</>
            ) : (
              <><CheckCircle2 size={18} /> Assign Course Now</>
            )}
          </button>
        </div>

        <div className="ac-card">
          <div className="ac-card__title" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} /> Select Target Groups
            </div>
            {subgroups.length > 0 && (
              <button 
                onClick={handleSelectAll}
                style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                {selectedGrades.length === subgroups.length ? "Deselect All" : "Select All"}
              </button>
            )}
          </div>

          {!selectedInstId ? (
            <div className="ac-empty-state" style={{ padding: '40px' }}>
              <AlertCircle size={40} style={{ opacity: 0.2, marginBottom: '12px' }} />
              <p>Please select an institution first to see available groups.</p>
            </div>
          ) : loading ? (
            <div className="ac-empty-state" style={{ padding: '40px' }}>
              <Loader2 size={40} className="animate-spin" style={{ color: 'var(--accent)' }} />
              <p>Fetching institutional structure...</p>
            </div>
          ) : subgroups.length === 0 ? (
            <div className="ac-no-users" style={{ padding: '40px' }}>
              No departments or grades found for this institution.
            </div>
          ) : (
            <div className="ac-subgroups-list">
              {subgroups.map(sg => (
                <div 
                  key={sg.id} 
                  className={`ac-subgroup-item ${selectedGrades.includes(sg.name) ? 'selected' : ''}`}
                  onClick={() => toggleGrade(sg.name)}
                >
                  <div className="ac-checkbox"></div>
                  <div>
                    <span className="ac-subgroup-name">{sg.name}</span>
                    <span className="ac-subgroup-type">{sg.type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedInstId && (
        <div className="ac-preview-section">
          <div className="ac-section-header">
            <h3>
              <Users size={20} />
              Institutional Structure & Recipients
              <span className="ac-count-badge">
                {`${selectedGrades.length} / ${subgroups.length} Groups Targeted`}
              </span>
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Select target groups from the list above to confirm the list of students who will be enrolled first.
            </p>
          </div>

          {fetchingUsers ? (
            <div className="ac-empty-state" style={{ padding: '60px' }}>
              <Loader2 size={40} className="animate-spin" style={{ color: 'var(--accent)' }} />
              <p>Synchronizing institutional directory...</p>
            </div>
          ) : (
            <div className="ac-preview-grid">
              {(selectedGrades.length > 0 ? selectedGrades : subgroups.map(s => s.name)).map(gradeName => {
                const isSelected = selectedGrades.includes(gradeName);
                const deptUsers = users.filter(u => {
                  const target = gradeName.trim().toLowerCase();
                  const uGrade = (u.grade?.toString() || "").trim().toLowerCase();
                  const uSubGroupName = (u.subGroup?.name || u.subgroup?.name || "").trim().toLowerCase();
                  return uGrade === target || uSubGroupName === target;
                });
                
                const students = deptUsers.filter(u => u.role?.toLowerCase() === 'student');
                const teachers = deptUsers.filter(u => ['teacher', 'professor', 'instructor', 'faculty', 'hod'].includes(u.role?.toLowerCase()));

                if (deptUsers.length === 0 && !isSelected) return null;

                return (
                  <div key={gradeName} className={`ac-dept-preview-card ${isSelected ? 'is-selected' : ''}`}>
                    <div className="ac-dept-preview-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="ac-dept-name">{gradeName}</span>
                        {isSelected && <span className="ac-tag-selected">Targeted</span>}
                      </div>
                      <div className="ac-dept-stats">
                        <span>{students.length} Students</span>
                        <span>{teachers.length} Staff</span>
                      </div>
                    </div>

                    <div className="ac-role-tables">
                      {/* STUDENTS FIRST */}
                      <div className="ac-role-table-wrap">
                        <div className="ac-role-label">Students</div>
                        {students.length > 0 ? (
                          <table className="ac-mini-table">
                            <thead>
                              <tr>
                                <th>Name</th>
                                <th>Reg No.</th>
                              </tr>
                            </thead>
                            <tbody>
                              {students.map(s => (
                                <tr key={s.id}>
                                  <td>{s.name}</td>
                                  <td style={{ fontSize: '11px', opacity: 0.7 }}>{s.registerNo || '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="ac-no-users">No students in this group</div>
                        )}
                      </div>

                      {/* STAFF SECOND */}
                      <div className="ac-role-table-wrap">
                        <div className="ac-role-label">Staff / Teachers</div>
                        {teachers.length > 0 ? (
                          <table className="ac-mini-table">
                            <thead>
                              <tr>
                                <th>Name</th>
                                <th>Role</th>
                              </tr>
                            </thead>
                            <tbody>
                              {teachers.map(t => (
                                <tr key={t.id}>
                                  <td>{t.name}</td>
                                  <td><span className="tag-xxs">{t.role}</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="ac-no-users">No staff in this group</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
