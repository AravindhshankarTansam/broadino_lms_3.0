"use client";

import React, { useState, useEffect } from "react";
import { Plus, Building, Building2, Pencil, Trash2, ChevronRight, Info, Mail, Phone, MapPin, Loader2, Users, ShieldAlert, ShieldCheck, Shield, GraduationCap, Users2, User, X, Lock, BookOpen, Calendar, Hash, ArrowLeft, Check, Eye, EyeOff, Search } from "lucide-react";
import "./Organizations.css";
import {
  getOrganizationsApi,
  createOrganizationApi,
  updateOrganizationApi,
  createInstitutionApi,
  updateInstitutionApi,
  deleteOrganizationApi,
  deleteInstitutionApi,
  createOrgUserApi,
  getOrgUsersByInstitutionApi,
  getOrgUserCountsByOrgApi,
  deleteOrgUserApi,
  updateOrgUserApi,
  bulkCourseAssignmentApi,
  updateInstitutionCourseLicenseApi
} from "@/api/organization.api";
import { getCoursesApi } from "@/api/course.api";
import { getSubGroupsByInstitutionApi, createSubGroupApi } from "@/api/subgroup.api";
import { enrollUserApi, unenrollUserApi, getUserEnrollmentsApi, getCourseEnrolledStudentsApi } from "@/api/enrollment.api";
import { toast } from "react-hot-toast";

// Types
type Institution = {
  id: number;
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  businessModel: "B2B" | "B2C";
  institutionType: "school" | "university" | "bootcamp";
  isActive?: boolean;
  courses?: { course_id: number; course_name: string }[];
};

type Organization = {
  id: number;
  name: string;
  institutions: Institution[];
};

type StaffMember = {
  id?: number;
  name?: string;
  email?: string;
  password?: string;
  grades?: string[];
  registerNo?: string;
  academicYear?: string;
  grade?: string;
  role: string;
  institution_id: number;
  organization_id: number;
  course_id?: number | null;
  managed_principals?: number[];
  institution?: { id: number; name: string };
  isActive?: boolean;
  enrollments?: { id: number; type: string; status: string; course: { course_id: number; course_name: string } }[];
};

export default function OrganizationsPage() {
  const DEFAULT_GRADES = Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`);

  const getCurrentAcademicYear = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed (0 = Jan, 5 = June)

    // Assume academic year starts in June (month 5)
    let startYear, endYear;
    if (currentMonth >= 5) {
      startYear = currentYear;
      endYear = currentYear + 1;
    } else {
      startYear = currentYear - 1;
      endYear = currentYear;
    }
    return `${startYear}-${String(endYear).slice(-2)}`;
  };

  const getPreviousAcademicYear = (current: string) => {
    const [start, endPart] = current.split('-');
    const startYear = parseInt(start);
    const prevStart = startYear - 1;
    const prevEnd = startYear;
    return `${prevStart}-${String(prevEnd).slice(-2)}`;
  };

  const currentYearStr = getCurrentAcademicYear();
  const previousYearStr = getPreviousAcademicYear(currentYearStr);

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrgId, setSelectedOrgId] = useState<number | null>(null);

  const [showOrgForm, setShowOrgForm] = useState(false);
  const [showInstForm, setShowInstForm] = useState(false);

  const [newOrgName, setNewOrgName] = useState("");
  const [editOrg, setEditOrg] = useState<Organization | null>(null);
  const [newInst, setNewInst] = useState<{ name: string; email: string; phone: string; street: string; city: string; state: string; zipCode: string; businessModel: "B2B" | "B2C"; institutionType: "school" | "university" | "bootcamp"; isActive: boolean }>({ name: "", email: "", phone: "", street: "", city: "", state: "", zipCode: "", businessModel: "B2B", institutionType: "school", isActive: true });
  const [editInst, setEditInst] = useState<Institution | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeInstForStaff, setActiveInstForStaff] = useState<Institution | null>(null);
  const [activeInstForLicenses, setActiveInstForLicenses] = useState<Institution | null>(null);
  const [activeRoleForm, setActiveRoleForm] = useState<string | null>(null);

  // Staff Form States (Multi-user)
  const [principals, setPrincipals] = useState([{ id: Date.now(), name: "", email: "", password: "", grades: [] as string[], isActive: true }]);
  const [teachers, setTeachers] = useState([{ id: Date.now(), name: "", email: "", password: "", grades: [] as string[], isActive: true, course_ids: [] as number[] }]);
  const [students, setStudents] = useState([{ id: Date.now(), name: "", registerNo: "", password: "", academicYear: currentYearStr, grade: "", isActive: true }]);
  const [showStudentPasswords, setShowStudentPasswords] = useState<Record<number, boolean>>({});
  const [srSupers, setSrSupers] = useState([{ id: Date.now(), name: "", email: "", password: "", managed_principals: [] as number[], isActive: true }]);
  const [supers, setSupers] = useState([{ id: Date.now(), name: "", email: "", password: "", managed_principals: [] as number[], isActive: true }]);

  const [persistedStaff, setPersistedStaff] = useState<StaffMember[]>([]);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [viewingList, setViewingList] = useState<string | null>(null);
  const [filterGrade, setFilterGrade] = useState<string>("");
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showQuickTeacherAdd, setShowQuickTeacherAdd] = useState(false);
  const [quickStudent, setQuickStudent] = useState<{ name: string; registerNo: string; password: string; academicYear: string; grade: string; isActive: boolean; course_ids: number[] }>({ name: "", registerNo: "", password: "", academicYear: currentYearStr, grade: "", isActive: true, course_ids: [] });
  const [quickTeacher, setQuickTeacher] = useState({ name: "", email: "", password: "", grades: [] as string[], isActive: true });
  const [expandedGrades, setExpandedGrades] = useState<Set<string>>(new Set());
  const [orgUserCounts, setOrgUserCounts] = useState<Record<number, any>>({});

  // Course Assignment States
  const [showAssignCourseModal, setShowAssignCourseModal] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseAssignments, setSelectedCourseAssignments] = useState<Record<number, string[]>>({});
  const [orgCourseAssignments, setOrgCourseAssignments] = useState<Record<number, Record<number, string[]>>>({});
  const [selectedCourseExpirations, setSelectedCourseExpirations] = useState<Record<number, string | null>>({});
  const [courseSearchQuery, setCourseSearchQuery] = useState("");
  const [instSearchQuery, setInstSearchQuery] = useState("");

  // Individual Enrollment States
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedUserForEnroll, setSelectedUserForEnroll] = useState<StaffMember | null>(null);
  const [userIndividualEnrollments, setUserIndividualEnrollments] = useState<any[]>([]);
  const [courseStudents, setCourseStudents] = useState<Record<number, any[]>>({});
  const [loadingUserEnrollments, setLoadingUserEnrollments] = useState(false);
  const [submittingEnrollment, setSubmittingEnrollment] = useState(false);
  const [modalSelectedInstId, setModalSelectedInstId] = useState<number | null>(null);

  const [activeSubGroups, setActiveSubGroups] = useState<string[]>([]);
  const [loadingSubGroups, setLoadingSubGroups] = useState(false);
  const [newSubGroupName, setNewSubGroupName] = useState("");

  // Fetch subgroups when activeInstForStaff changes
  useEffect(() => {
    if (activeInstForStaff?.id) {
      setLoadingSubGroups(true);
      getSubGroupsByInstitutionApi(activeInstForStaff.id)
        .then(res => {
          // Map to an array of subgroup names
          if (Array.isArray(res)) {
            setActiveSubGroups(res.map((sg: { name: string }) => sg.name));
          }
        })
        .catch(err => console.error("Failed to load subgroups", err))
        .finally(() => setLoadingSubGroups(false));
    } else {
      setActiveSubGroups([]);
    }
  }, [activeInstForStaff]);
  const currentSubGroups = activeSubGroups.length > 0
    ? activeSubGroups
    : (activeInstForStaff?.institutionType === 'school' ? DEFAULT_GRADES : []);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [submittingAssignment, setSubmittingAssignment] = useState(false);



  const fetchOrganizations = async () => {
    try {
      const data = await getOrganizationsApi();
      setOrganizations(data);
      // Automatically select the first organization if none is selected
      if (data && data.length > 0 && !selectedOrgId) {
        setSelectedOrgId(data[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch organizations:", error);
      toast.error("Failed to load organizations");
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async (instId: number) => {
    try {
      const response = await getOrgUsersByInstitutionApi(instId);
      setPersistedStaff(response.data || []);
    } catch (error) {
      console.error("Failed to fetch staff:", error);
      setPersistedStaff([]);
    }
  };

  const fetchCounts = async (orgId: number) => {
    try {
      const response = await getOrgUserCountsByOrgApi(orgId);
      setOrgUserCounts(response.data || {});
    } catch (error) {
      console.error("Failed to fetch counts:", error);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  useEffect(() => {
    if (activeInstForStaff) {
      fetchStaff(activeInstForStaff.id);
    }
  }, [activeInstForStaff]);

  useEffect(() => {
    if (selectedOrgId) {
      fetchCounts(selectedOrgId);
    }
  }, [selectedOrgId]);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoadingCourses(true);
      try {
        const res = await getCoursesApi();
        setCourses(res.data || []);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  const handleAssignCourses = async () => {
    if (!selectedOrgId) return;
    setSubmittingAssignment(true);
    try {
      // Perform bulk updates for each course assignment
      const assignmentEntries = Object.entries(selectedCourseAssignments);
      const targetInstId = activeInstForStaff?.id || modalSelectedInstId;

      await Promise.all(
        assignmentEntries.map(([courseId, grades]) =>
          bulkCourseAssignmentApi({
            organization_id: selectedOrgId,
            course_id: Number(courseId),
            grades: grades,
            institution_id: targetInstId || undefined,
            expiresAt: selectedCourseExpirations[Number(courseId)] || null
          })
        )
      );

      toast.success("Courses assigned to grades successfully!");

      // Update local state instantly for immediate UI reflection
      if (targetInstId) {
        setOrganizations(prev => prev.map(org => {
          if (org.id === selectedOrgId) {
            return {
              ...org,
              institutions: org.institutions.map((inst: any) => {
                if (inst.id === targetInstId) {
                  const currentCourses = inst.courses || [];
                  const newAssignments = assignmentEntries.map(([cid]) => {
                    const cId = Number(cid);
                    const courseInfo = courses.find(c => c.course_id === cId);
                    return {
                      course_id: cId,
                      course_name: courseInfo?.course_name || "Course",
                      status: 'active',
                      expires_at: selectedCourseExpirations[cId] || null
                    };
                  });
                  
                  // Merge without duplicates
                  const merged = [...currentCourses];
                  newAssignments.forEach(newA => {
                    const idx = merged.findIndex(c => c.course_id === newA.course_id);
                    if (idx > -1) merged[idx] = newA;
                    else merged.push(newA);
                  });
                  
                  return { ...inst, courses: merged };
                }
                return inst;
              })
            };
          }
          return org;
        }));
      }

      setShowAssignCourseModal(false);

      // Refresh staff list if we are viewing one
      if (activeInstForStaff) {
        fetchStaff(activeInstForStaff.id);
      }
      setCourseSearchQuery("");
      setSelectedCourseExpirations({});
    } catch (error) {
      toast.error("Failed to assign courses");
    } finally {
      setSubmittingAssignment(false);
    }
  };

  const handleOpenEnrollmentModal = async (user: StaffMember) => {
    if (!user.id) return;
    setSelectedUserForEnroll(user);
    setShowEnrollModal(true);
    setLoadingUserEnrollments(true);
    try {
      const res = await getUserEnrollmentsApi(user.id);
      const enrollments = res.data || [];
      setUserIndividualEnrollments(enrollments);

      if (user.role === 'principal' || user.role === 'instructor admin' || user.role === 'instructor_admin' || user.role === 'instructor') {
        const studentMap: Record<number, any[]> = {};
        const instId = user.institution_id || user.institution?.id;
        for (const enr of enrollments) {
          try {
            const studentsRes = await getCourseEnrolledStudentsApi(enr.course_id, instId);
            studentMap[enr.course_id] = studentsRes.data || [];
          } catch (err) {
            console.error("Failed to fetch students for course:", enr.course_id, err);
            studentMap[enr.course_id] = [];
          }
        }
        setCourseStudents(studentMap);
      }
    } catch (error) {
      console.error("Failed to fetch user enrollments:", error);
      toast.error("Failed to load individual enrollments");
    } finally {
      setLoadingUserEnrollments(false);
    }
  };

  const handleEnrollUser = async (courseId: number) => {
    if (!selectedUserForEnroll?.id) return;
    setSubmittingEnrollment(true);
    try {
      await enrollUserApi({
        userId: selectedUserForEnroll.id,
        courseId: courseId,
        type: 'assigned'
      });
      toast.success("User enrolled successfully!");
      // Refresh enrollments
      const res = await getUserEnrollmentsApi(selectedUserForEnroll.id);
      setUserIndividualEnrollments(res.data || []);
    } catch (error: any) {
      toast.error(error.message || "Enrollment failed");
    } finally {
      setSubmittingEnrollment(false);
    }
  };

  const handleUnenrollUser = async (courseId: number) => {
    if (!selectedUserForEnroll?.id) return;
    if (!confirm("Are you sure you want to remove this enrollment?")) return;
    setSubmittingEnrollment(true);
    try {
      await unenrollUserApi(selectedUserForEnroll.id, courseId);
      toast.success("Enrollment removed");
      // Refresh enrollments
      const res = await getUserEnrollmentsApi(selectedUserForEnroll.id);
      setUserIndividualEnrollments(res.data || []);
      toast.error("Failed to unenroll");
    } finally {
      setSubmittingEnrollment(false);
    }
  };

  const handleUpdateLicense = async (courseId: number, currentStatus: string, currentExpiresAt: string | null) => {
    if (!activeInstForLicenses) return;
    
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await updateInstitutionCourseLicenseApi(activeInstForLicenses.id, courseId, {
        status: newStatus,
        expiresAt: currentExpiresAt
      });
      toast.success(`License marked as ${newStatus}`);
      fetchOrganizations(); // Refresh the data to get updated licenses
    } catch (error: any) {
      toast.error(error.message || "Failed to update license");
    }
  };

  const handleUpdateLicenseExpiration = async (courseId: number, currentStatus: string, newExpiresAt: string | null) => {
    if (!activeInstForLicenses) return;
    try {
      await updateInstitutionCourseLicenseApi(activeInstForLicenses.id, courseId, {
        status: currentStatus as 'active' | 'inactive',
        expiresAt: newExpiresAt
      });
      toast.success("Expiration date updated");
      fetchOrganizations();
    } catch (error: any) {
      toast.error(error.message || "Failed to update expiration");
    }
  };


  // Default mapping for Sr. Super
  useEffect(() => {
    if (activeRoleForm === 'sr_super' && persistedStaff.length > 0) {
      const allSuperIds = persistedStaff
        .filter(s => s.role === 'super' && (s.institution_id === activeInstForStaff?.id || s.institution?.id === activeInstForStaff?.id))
        .map(s => s.id as number);

      if (allSuperIds.length > 0) {
        setSrSupers(prev => prev.map(row => ({
          ...row,
          managed_principals: allSuperIds
        })));
      }
    }
  }, [activeRoleForm, persistedStaff, activeInstForStaff]);

  const handleAddOrg = async () => {
    if (!newOrgName.trim()) return;
    setSubmitting(true);
    try {
      if (editOrg) {
        const updated = await updateOrganizationApi(editOrg.id, { name: newOrgName });
        setOrganizations(organizations.map(o => o.id === editOrg.id ? { ...o, name: updated.name } : o));
        setEditOrg(null);
        toast.success("Organization updated");
      } else {
        const newOrg = await createOrganizationApi({ name: newOrgName });
        setOrganizations([...organizations, { ...newOrg, institutions: [] }]);
        setSelectedOrgId(newOrg.id);
        toast.success("Organization created");
      }
      setNewOrgName("");
      setShowOrgForm(false);
    } catch (error) {
      toast.error(editOrg ? "Failed to update organization" : "Failed to create organization");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditOrg = (org: Organization, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditOrg(org);
    setNewOrgName(org.name);
    setShowOrgForm(true);
  };

  const handleAddInst = async () => {
    if (
      !selectedOrgId ||
      !newInst.name.trim() ||
      !newInst.email.trim() ||
      !newInst.phone.trim() ||
      !newInst.street.trim() ||
      !newInst.city.trim() ||
      !newInst.state.trim() ||
      !newInst.zipCode.trim()
    ) return;
    setSubmitting(true);
    try {
      const createdInst = await createInstitutionApi(selectedOrgId, newInst);

      setOrganizations(organizations.map(org => {
        if (org.id === selectedOrgId) {
          return {
            ...org,
            institutions: [...org.institutions, createdInst]
          };
        }
        return org;
      }));

      setNewInst({ name: "", email: "", phone: "", street: "", city: "", state: "", zipCode: "", businessModel: "B2B", institutionType: "school", isActive: true });
      setShowInstForm(false);
      setActiveInstForStaff(createdInst);
      toast.success("Institution added");
    } catch (error) {
      toast.error("Failed to add institution");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditInstSubmit = async () => {
    if (
      !editInst ||
      !editInst.name.trim() ||
      !editInst.email.trim() ||
      !editInst.phone.trim() ||
      !editInst.street.trim() ||
      !editInst.city.trim() ||
      !editInst.state.trim() ||
      !editInst.zipCode.trim()
    ) return;
    setSubmitting(true);
    try {
      // Sanitize data to remove non-column fields (like 'courses') before sending to backend
      const { courses, organization, ...updateData } = editInst as any;
      const updatedInst = await updateInstitutionApi(editInst.id, updateData);

      setOrganizations(organizations.map(org => {
        if (org.id === selectedOrgId) {
          return {
            ...org,
            institutions: org.institutions.map(inst => inst.id === updatedInst.id ? updatedInst : inst)
          };
        }
        return org;
      }));

      setEditInst(null);
      toast.success("Institution updated successfully");
    } catch (error) {
      toast.error("Failed to update institution");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOrg = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this organization?")) return;
    try {
      await deleteOrganizationApi(id);
      setOrganizations(organizations.filter(o => o.id !== id));
      if (selectedOrgId === id) setSelectedOrgId(null);
      toast.success("Organization deleted");
    } catch (error) {
      toast.error("Failed to delete organization");
    }
  };

  const handleDeleteInst = async (id: number) => {
    if (!confirm("Are you sure you want to delete this institution?")) return;
    try {
      await deleteInstitutionApi(id);
      setOrganizations(organizations.map(org => ({
        ...org,
        institutions: org.institutions.filter(i => i.id !== id)
      })));
      toast.success("Institution deleted");
    } catch (error) {
      toast.error("Failed to delete institution");
    }
  };

  const handleToggleInstStatus = async (inst: Institution) => {
    if (!inst.id) return;
    const newStatus = inst.isActive === false ? true : false;
    setOrganizations(organizations.map(org => ({
      ...org,
      institutions: org.institutions.map(i => i.id === inst.id ? { ...i, isActive: newStatus } : i)
    })));
    try {
      await updateInstitutionApi(inst.id, { isActive: newStatus });
      toast.success(`Institution marked as ${newStatus ? 'Active' : 'Inactive'}`);
    } catch (error) {
      setOrganizations(organizations.map(org => ({
        ...org,
        institutions: org.institutions.map(i => i.id === inst.id ? { ...i, isActive: !newStatus } : i)
      })));
      toast.error("Failed to update institution status");
    }
  };

  const handleToggleUserStatus = async (user: StaffMember) => {
    if (!user.id) return;

    const newStatus = user.isActive === false ? true : false;

    setPersistedStaff(prev =>
      Array.isArray(prev)
        ? prev.map(s => s.id === user.id ? { ...s, isActive: newStatus } : s)
        : []
    );

    try {
      await updateOrgUserApi(user.id, { isActive: newStatus });
      toast.success(`User marked as ${newStatus ? 'Active' : 'Inactive'}`);
    } catch (error) {
      setPersistedStaff(prev =>
        Array.isArray(prev)
          ? prev.map(s => s.id === user.id ? { ...s, isActive: !newStatus } : s)
          : []
      );
      toast.error("Failed to update status");
    }
  };

  const selectedOrg = organizations.find(o => o.id === selectedOrgId);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#94117a]" />
      </div>
    );
  }

  const handleEditClick = (staff: StaffMember) => {
    setEditingStaff({
      ...staff,
      grades: Array.isArray(staff.grades) ? [...staff.grades] : [],
      name: staff.name || "",
      email: staff.email || "",
      password: "" // Don't pre-fill password
    });
    setViewingList(null);
    setActiveRoleForm(null);
  };

  return (
    <div className="organizations-container">
      <div className="org-page__header">
        <div>
          <h1 className="org-page__title">
            <Building2 className="w-8 h-8 text-[#94117a]" />
            Hierarchy Management
          </h1>
          <p className="org-page__subtitle">Manage your master organizations and their institutions.</p>
        </div>
      </div>

      <div className="org-layout">
        {/* Left Side: Organizations */}
        <div className="org-section org-section--left">
          <div className="org-section__header">
            <h2 className="org-section__title">Master Organizations</h2>
            <button className="org-btn-add" onClick={() => setShowOrgForm(true)}>
              <Plus size={16} /> Add Master
            </button>
          </div>

          {showOrgForm && (
            <div className="org-mini-form animate-in fade-in slide-in-from-top-2">
              <input
                placeholder="Organization Name"
                className="org-input"
                value={newOrgName}
                onChange={e => setNewOrgName(e.target.value)}
                autoFocus
              />
              <div className="org-mini-form__actions">
                <button className="org-btn-ghost" onClick={() => { setShowOrgForm(false); setEditOrg(null); setNewOrgName(""); }}>Cancel</button>
                <button
                  className="org-btn-primary"
                  onClick={handleAddOrg}
                  disabled={submitting || !newOrgName.trim()}
                >
                  {submitting ? "Saving..." : editOrg ? "Update" : "Save"}
                </button>
              </div>
            </div>
          )}

          <div className="org-list">
            {organizations.map(org => (
              <div
                key={org.id}
                className={`org-item ${selectedOrgId === org.id ? 'org-item--active' : ''}`}
                onClick={() => setSelectedOrgId(org.id)}
              >
                <div className="org-item__icon">
                  <Building size={18} />
                </div>
                <span className="org-item__name">{org.name}</span>
                <div className="org-item__actions">
                  <button onClick={(e) => handleEditOrg(org, e)} className="org-item__edit">
                    <Pencil size={14} />
                  </button>
                  <button onClick={(e) => handleDeleteOrg(org.id, e)} className="org-item__del">
                    <Trash2 size={14} />
                  </button>
                  <ChevronRight size={16} className="org-item__arrow" />
                </div>
              </div>
            ))}
            {organizations.length === 0 && !showOrgForm && (
              <div className="org-empty-list">
                <p>No organizations found.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Institutions */}
        <div className="org-section org-section--right">
          {!selectedOrg ? (
            <div className="org-empty-state">
              <div className="org-empty-state__icon">
                <Info size={48} className="text-zinc-300" />
              </div>
              <h3>Select an Organization</h3>
              <p>Choose a master organization from the left panel to manage its institutions.</p>
            </div>
          ) : (
            <>
              <div className="org-section__header">
                <div className="flex flex-col">
                  <h2 className="org-section__title">{selectedOrg.name}</h2>
                  <p className="org-section__subtitle">Manage institutions under this organization</p>
                </div>
                <div className="flex gap-2">
                  <button
                    className="org-btn-add"
                    style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                    onClick={() => setShowAssignCourseModal(true)}
                  >
                    <BookOpen size={16} /> Assign Course
                  </button>
                  <button className="org-btn-add" onClick={() => setShowInstForm(true)}>
                    <Plus size={16} /> Add Institution
                  </button>
                </div>
              </div>

              {/* Institution Summary Card */}
              <div className="inst-summary-card animate-in slide-in-from-top-4">
                <div className="inst-summary-card__icon">
                  <Building2 size={24} />
                </div>
                <div className="inst-summary-card__info">
                  <span className="inst-summary-card__label">Active Institutions</span>
                  <h3 className="inst-summary-card__value">{selectedOrg.institutions.length}</h3>
                  <p className="inst-summary-card__desc">Total registered institutions in {selectedOrg.name}</p>
                </div>

                {/* Previous Year Stats */}
                <div className="inst-summary-card__divider"></div>
                <div className="inst-summary-card__info">
                  <span className="inst-summary-card__label">Previous Year Enrollment ({previousYearStr})</span>
                  <h3 className="inst-summary-card__value text-zinc-500">
                    {Object.values(orgUserCounts).reduce((acc, inst: any) => acc + (inst.byYear?.[previousYearStr]?.total || 0), 0)}
                  </h3>
                  <p className="inst-summary-card__desc">Total student enrollment from the {previousYearStr} academic cycle</p>
                </div>
              </div>

              <div className="inst-content">
                {showInstForm && (
                  <div className="inst-form-card animate-in zoom-in-95 fade-in duration-200">
                    <div className="inst-form-header">
                      <h3>New Institution</h3>
                      <button className="org-btn-close" onClick={() => setShowInstForm(false)}>
                        <Plus size={18} className="rotate-45" />
                      </button>
                    </div>
                    <div className="inst-form-grid">
                      <div className="org-field">
                        <label>Institution Name</label>
                        <input
                          placeholder="e.g. Harvard University"
                          className="org-input"
                          value={newInst.name}
                          onChange={e => setNewInst({ ...newInst, name: e.target.value })}
                        />
                      </div>
                      <div className="org-field">
                        <label>Business Model</label>
                        <select
                          className="org-input"
                          value={newInst.businessModel}
                          onChange={e => {
                            const val = e.target.value as "B2B" | "B2C";
                            setNewInst({
                              ...newInst,
                              businessModel: val,
                              institutionType: val === "B2C" ? "bootcamp" : "school"
                            });
                          }}
                        >
                          <option value="B2B">B2B (Schools & Universities)</option>
                          <option value="B2C">B2C (Bootcamps & Direct Courses)</option>
                        </select>
                      </div>
                      <div className="org-field">
                        <label>Institution Type</label>
                        <select
                          className="org-input"
                          value={newInst.institutionType}
                          onChange={e => setNewInst({ ...newInst, institutionType: e.target.value as any })}
                        >
                          {newInst.businessModel === "B2B" ? (
                            <>
                              <option value="school">K-12 School</option>
                              <option value="university">University / College</option>
                            </>
                          ) : (
                            <option value="bootcamp">Bootcamp / Summer Camp</option>
                          )}
                        </select>
                      </div>
                      <div className="org-field">
                        <label>Email Address</label>
                        <input
                          placeholder="contact@institution.com"
                          className="org-input"
                          value={newInst.email}
                          onChange={e => setNewInst({ ...newInst, email: e.target.value })}
                        />
                      </div>
                      <div className="org-field">
                        <label>Phone Number</label>
                        <input
                          placeholder="+1 (555) 000-0000"
                          className="org-input"
                          value={newInst.phone}
                          onChange={e => setNewInst({ ...newInst, phone: e.target.value })}
                        />
                      </div>
                      <div className="org-field">
                        <label>Street Address</label>
                        <input
                          placeholder="123 Main St"
                          className="org-input"
                          value={newInst.street}
                          onChange={e => setNewInst({ ...newInst, street: e.target.value })}
                        />
                      </div>
                      <div className="org-field">
                        <label>City</label>
                        <input
                          placeholder="New York"
                          className="org-input"
                          value={newInst.city}
                          onChange={e => setNewInst({ ...newInst, city: e.target.value })}
                        />
                      </div>
                      <div className="org-field">
                        <label>State / Province</label>
                        <input
                          placeholder="NY"
                          className="org-input"
                          value={newInst.state}
                          onChange={e => setNewInst({ ...newInst, state: e.target.value })}
                        />
                      </div>
                      <div className="org-field">
                        <label>Zip / Postal Code</label>
                        <input
                          placeholder="10001"
                          className="org-input"
                          value={newInst.zipCode}
                          onChange={e => setNewInst({ ...newInst, zipCode: e.target.value })}
                        />
                      </div>
                      <div className="org-field">
                        <label>Initial Status</label>
                        <div className="flex items-center gap-3 mt-2">
                          <div
                            className={`toggle-switch ${newInst.isActive !== false ? 'active' : ''}`}
                            onClick={() => setNewInst({ ...newInst, isActive: !newInst.isActive })}
                          >
                            <div className="toggle-switch-handle"></div>
                          </div>
                          <span className="text-sm font-medium">{newInst.isActive !== false ? 'Active' : 'Inactive'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="inst-form-actions">
                      <button className="org-btn-ghost" onClick={() => setShowInstForm(false)}>Cancel</button>
                      <button
                        className="org-btn-primary"
                        onClick={handleAddInst}
                        disabled={
                          submitting ||
                          !newInst.name.trim() ||
                          !newInst.email.trim() ||
                          !newInst.phone.trim() ||
                          !newInst.street.trim() ||
                          !newInst.city.trim() ||
                          !newInst.state.trim() ||
                          !newInst.zipCode.trim()
                        }
                      >
                        {submitting ? "Creating..." : "Create Institution"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="org-search-wrap mb-6 max-w-md animate-in fade-in slide-in-from-left-4 duration-500">
                  <Search className="org-search-icon" size={18} />
                  <input
                    className="org-input org-search-input"
                    placeholder="Search institutions by name or email..."
                    value={instSearchQuery}
                    onChange={e => setInstSearchQuery(e.target.value)}
                  />
                </div>

                <div className="inst-grid">
                  {selectedOrg.institutions
                    .filter(inst => 
                      (inst.name || "").toLowerCase().includes(instSearchQuery.toLowerCase()) ||
                      (inst.email || "").toLowerCase().includes(instSearchQuery.toLowerCase())
                    )
                    .map(inst => (
                    <React.Fragment key={inst.id}>
                      {editInst?.id === inst.id ? (
                        <div className="inst-form-card animate-in zoom-in-95 fade-in duration-200" style={{ gridColumn: '1 / -1', marginBottom: '1rem' }}>
                          <div className="inst-form-header">
                            <h3>Edit Institution</h3>
                            <button className="org-btn-close" onClick={() => setEditInst(null)}>
                              <Plus size={18} className="rotate-45" />
                            </button>
                          </div>
                          <div className="inst-form-grid">
                            <div className="org-field">
                              <label>Institution Name</label>
                              <input
                                placeholder="e.g. Harvard University"
                                className="org-input"
                                value={editInst.name}
                                onChange={e => setEditInst({ ...editInst, name: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>Business Model</label>
                              <select
                                className="org-input"
                                value={editInst.businessModel}
                                onChange={e => {
                                  const val = e.target.value as "B2B" | "B2C";
                                  setEditInst({
                                    ...editInst,
                                    businessModel: val,
                                    institutionType: val === "B2C" ? "bootcamp" : "school"
                                  });
                                }}
                              >
                                <option value="B2B">B2B (Schools & Universities)</option>
                                <option value="B2C">B2C (Bootcamps & Direct Courses)</option>
                              </select>
                            </div>
                            <div className="org-field">
                              <label>Institution Type</label>
                              <select
                                className="org-input"
                                value={editInst.institutionType}
                                onChange={e => setEditInst({ ...editInst, institutionType: e.target.value as any })}
                              >
                                {editInst.businessModel === "B2B" ? (
                                  <>
                                    <option value="school">School (K-12)</option>
                                    <option value="university">University / College</option>
                                  </>
                                ) : (
                                  <option value="bootcamp">Bootcamp / Direct Course</option>
                                )}
                              </select>
                            </div>
                            <div className="org-field">
                              <label>Email Address</label>
                              <input
                                type="email"
                                placeholder="contact@harvard.edu"
                                className="org-input"
                                value={editInst.email}
                                onChange={e => setEditInst({ ...editInst, email: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>Phone Number</label>
                              <input
                                type="tel"
                                placeholder="+1 (555) 123-4567"
                                className="org-input"
                                value={editInst.phone}
                                onChange={e => setEditInst({ ...editInst, phone: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>Street Address</label>
                              <input
                                placeholder="123 Campus Drive"
                                className="org-input"
                                value={editInst.street}
                                onChange={e => setEditInst({ ...editInst, street: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>City</label>
                              <input
                                placeholder="Cambridge"
                                className="org-input"
                                value={editInst.city}
                                onChange={e => setEditInst({ ...editInst, city: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>State / Province</label>
                              <input
                                placeholder="MA"
                                className="org-input"
                                value={editInst.state}
                                onChange={e => setEditInst({ ...editInst, state: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>Zip / Postal Code</label>
                              <input
                                placeholder="02138"
                                className="org-input"
                                value={editInst.zipCode}
                                onChange={e => setEditInst({ ...editInst, zipCode: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>Current Status</label>
                              <div className="flex items-center gap-3 mt-2">
                                <div
                                  className={`toggle-switch ${editInst.isActive !== false ? 'active' : ''}`}
                                  onClick={() => setEditInst({ ...editInst, isActive: !editInst.isActive })}
                                >
                                  <div className="toggle-switch-handle"></div>
                                </div>
                                <span className="text-sm font-medium">{editInst.isActive !== false ? 'Active' : 'Inactive'}</span>
                              </div>
                            </div>
                          </div>
                          <div className="inst-form-actions">
                            <button className="org-btn-ghost" onClick={() => setEditInst(null)}>Cancel</button>
                            <button
                              className="org-btn-primary"
                              onClick={handleEditInstSubmit}
                              disabled={
                                submitting ||
                                !editInst.name.trim() ||
                                !editInst.email.trim() ||
                                !editInst.phone.trim() ||
                                !editInst.street.trim() ||
                                !editInst.city.trim() ||
                                !editInst.state.trim() ||
                                !editInst.zipCode.trim()
                              }
                            >
                              {submitting ? "Updating..." : "Update Institution"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="inst-card">
                          <div className="inst-card__header">
                            <div className="flex items-center gap-3">
                              <h4>{inst.name}</h4>
                              <div
                                className={`toggle-switch ${inst.isActive !== false ? 'active' : ''}`}
                                onClick={(e) => { e.stopPropagation(); handleToggleInstStatus(inst); }}
                                title={inst.isActive !== false ? "Active" : "Inactive"}
                              >
                                <div className="toggle-switch-handle"></div>
                              </div>
                            </div>
                            <div className="inst-card__actions">
                              <button
                                className="inst-action-btn"
                                title={`Manage Staff & Users\n• Students: ${orgUserCounts[inst.id]?.student || 0}\n• Teachers: ${orgUserCounts[inst.id]?.teacher || 0}\n• Principals: ${orgUserCounts[inst.id]?.principal || 0}`}
                                onClick={() => setActiveInstForStaff(inst)}
                              >
                                <Users size={14} />
                              </button>
                              <button
                                className="inst-action-btn"
                                title={`Manage Course Licenses\n• Active: ${inst.courses?.filter((c: any) => c.status !== 'inactive').length || 0}\n• Inactive: ${inst.courses?.filter((c: any) => c.status === 'inactive').length || 0}`}
                                onClick={() => setActiveInstForLicenses(inst)}
                              >
                                <ShieldCheck size={14} />
                              </button>
                              <button onClick={(e) => { e.stopPropagation(); setEditInst(inst); }} className="inst-action-btn" title="Edit Institution Details">
                                <Pencil size={14} />
                              </button>
                              <button onClick={() => handleDeleteInst(inst.id)} className="inst-action-btn inst-action-btn--danger" title="Delete Institution">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          <div className="inst-card__body">
                            <div className="inst-info">
                              <Mail size={14} />
                              <span>{inst.email || "No email"}</span>
                            </div>
                            <div className="inst-info">
                              <Phone size={14} />
                              <span>{inst.phone || "No phone"}</span>
                            </div>
                            <div className="inst-info">
                              <MapPin size={14} />
                              <span>{`${inst.street || ""}${inst.street && inst.city ? ", " : ""}${inst.city || ""}${inst.city && inst.state ? ", " : ""}${inst.state || ""}${inst.state && inst.zipCode ? " - " : ""}${inst.zipCode || ""}` || "No address"}</span>
                            </div>

                            <div className="mt-4 pt-3 border-t border-zinc-100">
                              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Licensed Courses</label>
                              <div className="flex flex-wrap gap-1.5">
                                {inst.courses && inst.courses.length > 0 ? (
                                  inst.courses.map((c: any) => (
                                    <span 
                                      key={c.course_id} 
                                      className={`tag-xxs flex items-center gap-1 ${c.status === 'inactive' ? 'opacity-60 bg-zinc-100 text-zinc-500 border-zinc-200' : 'tag-xxs--indigo'}`}
                                      title={c.status === 'inactive' ? 'License Inactive' : 'License Active'}
                                    >
                                      <div className={`w-1.5 h-1.5 rounded-full ${c.status === 'inactive' ? 'bg-rose-400' : 'bg-teal-500'}`}></div>
                                      {c.course_name}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-[10px] text-zinc-400 italic">No courses assigned</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="inst-card__footer">
                            <div className="inst-stats">
                              {(orgUserCounts[inst.id]?.sr_super || 0) > 0 && (
                                <div className="inst-stat" title="Sr. Superintendents">
                                  <ShieldAlert size={12} className="text-rose-600" />
                                  <span className="inst-stat__label">Sr. Super:</span>
                                  <span className="inst-stat__value">{orgUserCounts[inst.id]?.sr_super}</span>
                                </div>
                              )}
                              {(orgUserCounts[inst.id]?.super || 0) > 0 && (
                                <div className="inst-stat" title="Superintendents">
                                  <ShieldCheck size={12} className="text-amber-600" />
                                  <span className="inst-stat__label">Super:</span>
                                  <span className="inst-stat__value">{orgUserCounts[inst.id]?.super}</span>
                                </div>
                              )}
                              <div className="inst-stat" title={inst.institutionType === 'university' ? 'Deans / Principal' : inst.institutionType === 'bootcamp' ? 'Admins' : 'Principals'}>
                                <Shield size={12} className="text-rose-600" />
                                <span className="inst-stat__label">{inst.institutionType === 'university' ? 'Principal:' : inst.institutionType === 'bootcamp' ? 'Admins:' : 'Principals:'}</span>
                                <span className="inst-stat__value">{orgUserCounts[inst.id]?.principal || 0}</span>
                              </div>
                              {inst.institutionType === 'university' && (
                                <div className="inst-stat" title="Head of Departments">
                                  <Shield size={12} className="text-[#94117a]" />
                                  <span className="inst-stat__label">HODs:</span>
                                  <span className="inst-stat__value">{orgUserCounts[inst.id]?.hod || 0}</span>
                                </div>
                              )}
                              <div className="inst-stat" title={inst.institutionType === 'university' ? 'Professors' : inst.institutionType === 'bootcamp' ? 'Instructors' : 'Teachers'}>
                                <Users2 size={12} className="text-emerald-600" />
                                <span className="inst-stat__label">{inst.institutionType === 'university' ? 'Professors:' : inst.institutionType === 'bootcamp' ? 'Instructors:' : 'Teachers:'}</span>
                                <span className="inst-stat__value">{(orgUserCounts[inst.id]?.teacher || 0) + (orgUserCounts[inst.id]?.professor || 0) + (orgUserCounts[inst.id]?.instructor || 0)}</span>
                              </div>
                              <div className="inst-stat inst-stat--student" title="Students">
                                <div className="flex items-center gap-2 w-full">
                                  <GraduationCap size={12} className="text-[#94117a]" />
                                  <span className="inst-stat__label">Current Students ({currentYearStr}):</span>
                                  <span className="inst-stat__value">{orgUserCounts[inst.id]?.byYear?.[currentYearStr]?.total || 0}</span>
                                </div>
                                <div className="inst-grade-breakdown">
                                  {currentSubGroups.map(grade => {
                                    const count = orgUserCounts[inst.id]?.byYear?.[currentYearStr]?.grades?.[grade] || 0;
                                    return (
                                      <div key={grade} className={`grade-pill ${count > 0 ? 'is-active' : ''}`}>
                                        <span className="grade-pill__name">{grade.replace("Grade ", "G")} - </span>
                                        <span className="grade-pill__count">{count}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                            <button
                              className="inst-manage-btn"
                              onClick={() => setActiveInstForStaff(inst)}
                            >
                              Manage
                            </button>
                          </div>
                        </div>
                      )}
                    </React.Fragment>
                  ))}

                  {selectedOrg.institutions.length === 0 && !showInstForm && (
                    <div className="inst-empty col-span-full">
                      <div className="inst-empty__icon">
                        <Building2 size={40} className="text-zinc-200" />
                      </div>
                      <p>No institutions added to this organization yet.</p>
                      <button className="org-btn-primary mt-4" onClick={() => setShowInstForm(true)}>
                        <Plus size={16} /> Add First Institution
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Staff Management Modal */}
      {activeInstForStaff && (
        <div className="staff-modal-overlay">
          <div className="staff-modal animate-in zoom-in-95">
            <div className="staff-modal__header">
              <div>
                <h2 className="staff-modal__title">Staff Management</h2>
                <p className="staff-modal__subtitle">Setting up roles for <span className="font-bold text-[#94117a]">{activeInstForStaff.name}</span></p>
              </div>
              <button className="staff-modal__close" onClick={() => setActiveInstForStaff(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="staff-modal__content">
              {editingStaff ? (
                <div className="role-setup-form animate-in slide-in-from-right-4">
                  <div className="role-setup-header">
                    <Pencil className="text-[#94117a]" size={32} />
                    <div>
                      <h3>Edit {editingStaff.role.charAt(0).toUpperCase() + editingStaff.role.slice(1)}</h3>
                      <p>Modify details for {editingStaff.name || editingStaff.email || editingStaff.registerNo}</p>
                    </div>
                  </div>

                  <div className="multi-form-row mt-6">
                    <div className="form-grid-2">
                      <div className="org-field">
                        <label><User size={14} /> Full Name</label>
                        <input
                          className="org-input"
                          value={editingStaff.name || ""}
                          onChange={e => setEditingStaff({ ...editingStaff, name: e.target.value })}
                        />
                      </div>
                      {editingStaff.role !== 'student' ? (
                        <div className="org-field">
                          <label><Mail size={14} /> Email Address</label>
                          <input
                            className="org-input"
                            value={editingStaff.email || ""}
                            onChange={e => setEditingStaff({ ...editingStaff, email: e.target.value })}
                          />
                        </div>
                      ) : (
                        <div className="org-field">
                          <label><Hash size={14} /> Registration No.</label>
                          <input
                            className="org-input"
                            value={editingStaff.registerNo || ""}
                            onChange={e => setEditingStaff({ ...editingStaff, registerNo: e.target.value })}
                          />
                        </div>
                      )}
                      <div className="org-field">
                        <label><Lock size={14} /> New Password (leave blank to keep current)</label>
                        <input
                          type="password"
                          className="org-input"
                          placeholder="••••••••"
                          onChange={e => setEditingStaff({ ...editingStaff, password: e.target.value })}
                        />
                      </div>
                      <div className="org-field">
                        <label>Current Status</label>
                        <div className="flex items-center gap-3 mt-2">
                          <div
                            className={`toggle-switch ${editingStaff.isActive !== false ? 'active' : ''}`}
                            onClick={() => setEditingStaff({ ...editingStaff, isActive: editingStaff.isActive === false ? true : false })}
                          >
                            <div className="toggle-switch-handle"></div>
                          </div>
                          <span className="text-sm font-medium">{editingStaff.isActive !== false ? 'Active' : 'Inactive'}</span>
                        </div>
                      </div>
                      {editingStaff.role === 'student' && (
                        <div className="org-field">
                          <label><Calendar size={14} /> Academic Year</label>
                          <select
                            className="org-input"
                            value={editingStaff.academicYear}
                            onChange={e => setEditingStaff({ ...editingStaff, academicYear: e.target.value })}
                          >
                            <option value={previousYearStr}>{previousYearStr}</option>
                            <option value={currentYearStr}>{currentYearStr}</option>
                          </select>
                        </div>
                      )}
                      {editingStaff.role === 'student' && (
                        <div className="org-field">
                          <label>{activeInstForStaff?.institutionType === 'university' ? 'Department' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batch' : 'Grade'}</label>
                          <select
                            className="org-input"
                            value={editingStaff.grade}
                            onChange={e => setEditingStaff({ ...editingStaff, grade: e.target.value })}
                          >
                            {currentSubGroups.map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                        </div>
                      )}
                    </div>

                    {['teacher', 'professor', 'instructor', 'principal', 'hod'].includes(editingStaff.role) && (
                      <div className="org-field mt-4">
                        <label>Assigned {activeInstForStaff?.institutionType === 'university' ? 'Departments' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batches' : 'Grades'}</label>
                        <div className="flex flex-wrap gap-2">
                          {currentSubGroups.map(grade => {
                            const isSelected = editingStaff.grades?.includes(grade);
                            return (
                              <button
                                key={grade}
                                className={`grade-tag ${isSelected ? 'active' : ''}`}
                                onClick={() => {
                                  const currentGrades = editingStaff.grades || [];
                                  setEditingStaff({
                                    ...editingStaff,
                                    grades: isSelected
                                      ? currentGrades.filter(g => g !== grade)
                                      : [...currentGrades, grade]
                                  });
                                }}
                              >
                                {isSelected && <Check size={12} />}
                                {grade}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {editingStaff.role === 'super' && (
                      <div className="org-field mt-4">
                        <label>Managed Principals</label>
                        <div className="flex flex-wrap gap-2">
                          <div className="principal-select-grid mt-2">
                            {persistedStaff
                              .filter(p => ['principal', 'admin', 'hod'].includes(p.role) && (p.institution_id === activeInstForStaff?.id || p.institution?.id === activeInstForStaff?.id))
                              .map(p => {
                                const isSelected = (editingStaff as any).managed_principals?.includes(p.id);
                                return (
                                  <div
                                    key={p.id}
                                    className={`principal-mini-card ${isSelected ? 'active' : ''}`}
                                    onClick={() => {
                                      const currentManaged = (editingStaff as any).managed_principals || [];
                                      setEditingStaff({
                                        ...editingStaff,
                                        managed_principals: isSelected
                                          ? currentManaged.filter((id: any) => id !== p.id)
                                          : [...currentManaged, p.id]
                                      } as any);
                                    }}
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="font-bold text-sm">{p.name || "N/A"}</span>
                                      {isSelected && <Check size={14} className="text-[#94117a]" />}
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {p.grades?.map((g: string) => <span key={g} className="tag-xxs">{g}</span>)}
                                      {(!p.grades || p.grades.length === 0) && <span className="text-[10px] text-zinc-400 italic">No grades</span>}
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      </div>
                    )}

                    {editingStaff.role === 'sr_super' && (
                      <div className="org-field mt-4">
                        <label>Managed Superintendents</label>
                        <div className="principal-select-grid mt-2">
                          {persistedStaff
                            .filter(s => s.role === 'super' && (s.institution_id === activeInstForStaff?.id || s.institution?.id === activeInstForStaff?.id))
                            .map(s => {
                              const isSelected = (editingStaff as any).managed_principals?.includes(s.id);
                              return (
                                <div
                                  key={s.id}
                                  className={`principal-mini-card ${isSelected ? 'active' : ''}`}
                                  onClick={() => {
                                    const currentManaged = (editingStaff as any).managed_principals || [];
                                    setEditingStaff({
                                      ...editingStaff,
                                      managed_principals: isSelected
                                        ? currentManaged.filter((id: any) => id !== s.id)
                                        : [...currentManaged, s.id]
                                    } as any);
                                  }}
                                >
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="font-bold text-sm">{s.name || "N/A"}</span>
                                    {isSelected && <Check size={14} className="text-rose-600" />}
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    <span className="tag-xxs">Superintendent</span>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="role-setup-actions">
                    <button className="org-btn-ghost" onClick={() => setEditingStaff(null)}>Cancel</button>
                    <button className="org-btn-primary" onClick={async () => {
                      if (!editingStaff.id) return;
                      setSubmitting(true);
                      try {
                        const { id, institution, ...data } = editingStaff;
                        await updateOrgUserApi(id, data);
                        toast.success("User updated successfully");
                        setEditingStaff(null);
                        if (activeInstForStaff) fetchStaff(activeInstForStaff.id);
                        if (selectedOrgId) fetchCounts(selectedOrgId);
                      } catch (error: any) {
                        toast.error(error.message || "Update failed");
                      } finally {
                        setSubmitting(false);
                      }
                    }}>
                      {submitting ? <Loader2 className="animate-spin" size={16} /> : "Update User"}
                    </button>
                  </div>
                </div>
              ) : !activeRoleForm && !viewingList ? (
                <div className="staff-roles-grid">
                  {(() => {
                    const roles = [
                      { id: 'admin', label: 'Institution Admin', icon: ShieldAlert, color: 'rose', desc: 'Main local administrator', hasList: true }
                    ];

                    const type = activeInstForStaff?.institutionType || 'school';

                    if (type === 'school') {
                      roles.push(
                        { id: 'principal', label: 'Principal', icon: Shield, color: 'indigo', desc: 'Academic leader', hasList: true },
                        { id: 'teacher', label: 'Teacher', icon: Users2, color: 'emerald', desc: 'Classroom management', hasList: true }
                      );
                    } else if (type === 'university') {
                      roles.push(
                        { id: 'principal', label: 'Dean / Principal', icon: Shield, color: 'indigo', desc: 'Faculty leader', hasList: true },
                        { id: 'hod', label: 'Head of Dept', icon: Users2, color: 'emerald', desc: 'Department leader', hasList: true },
                        { id: 'professor', label: 'Professor', icon: Users2, color: 'indigo', desc: 'Course management', hasList: true }
                      );
                    } else if (type === 'bootcamp') {
                      roles.push(
                        { id: 'instructor', label: 'Instructor', icon: Users2, color: 'emerald', desc: 'Camp / Batch leader', hasList: true }
                      );
                    }

                    roles.push({ id: 'student', label: 'Student', icon: GraduationCap, color: 'blue', desc: 'Enrollment and progress', hasList: true });
                    roles.push({ id: 'subgroup', label: 'Master Table', icon: Hash, color: 'zinc', desc: `Setup ${type === 'university' ? 'Departments' : type === 'bootcamp' ? 'Batches' : 'Grades'}`, hasList: false });

                    return roles.map((role) => {
                      const adminExists = role.id === 'admin' && Array.isArray(persistedStaff) && persistedStaff.some(s => s.role === 'admin' && (s.institution_id === activeInstForStaff?.id || s.institution?.id === activeInstForStaff?.id));

                      // Calculate active user count for this role
                      let count = 0;
                      if (role.id === 'student') {
                        count = orgUserCounts[activeInstForStaff?.id]?.byYear?.[currentYearStr]?.total || 0;
                      } else if (role.id !== 'subgroup') {
                        count = orgUserCounts[activeInstForStaff?.id]?.[role.id] || 0;
                      }

                      return (
                        <div key={role.id} className="role-card">
                          {role.id !== 'subgroup' && count > 0 && (
                            <div className="role-card__count-badge" title={`${count} Active Users`}>
                              {count}
                            </div>
                          )}
                          <div className={`role-card__icon role-card__icon--${role.color}`}>
                            <role.icon size={24} />
                          </div>
                          <div className="role-card__info">
                            <h4>{role.label}</h4>
                            <p>{role.desc}</p>
                          </div>
                          <div className="role-card__actions-stack">
                            {!adminExists ? (
                              <button className="role-card__btn" onClick={() => setActiveRoleForm(role.id)}>
                                <Plus size={16} /> Setup
                              </button>
                            ) : (
                              <button className="role-card__btn role-card__btn--disabled" disabled title="Admin already exists">
                                <Check size={16} /> Setup Complete
                              </button>
                            )}
                            {role.hasList && (
                              <button className="role-card__btn role-card__btn--ghost" onClick={() => setViewingList(role.id)}>
                                <Info size={16} /> View List
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              ) : viewingList ? (
                <div className="role-list-view animate-in slide-in-from-bottom-4">
                  <button className="role-setup-back" onClick={() => setViewingList(null)}>
                    <ArrowLeft size={16} /> Back to Roles
                  </button>

                  <div className="role-setup-header">
                    {['teacher', 'professor', 'instructor'].includes(viewingList) ? (
                      <Users2 className="text-emerald-600" size={32} />
                    ) : ['principal', 'hod'].includes(viewingList) ? (
                      <Shield className="text-[#94117a]" size={32} />
                    ) : viewingList === 'admin' ? (
                      <ShieldAlert className="text-rose-600" size={32} />
                    ) : (viewingList === 'sr_super' || viewingList === 'super') ? (
                      <ShieldCheck className={viewingList === 'sr_super' ? "text-rose-600" : "text-orange-600"} size={32} />
                    ) : (
                      <User className="text-[#94117a]" size={32} />
                    )}
                    <div>
                      <h3>
                        {viewingList === 'teacher' ? 'Teacher Directory' :
                          viewingList === 'professor' ? 'Professor Directory' :
                            viewingList === 'instructor' ? 'Instructor Directory' :
                              viewingList === 'principal' ? 'Principal Directory' :
                                viewingList === 'hod' ? 'HOD Directory' :
                                  viewingList === 'admin' ? 'Institution Admin Directory' :
                                    viewingList === 'sr_super' ? 'Sr. Superintendent Directory' :
                                      viewingList === 'super' ? 'Superintendent Directory' :
                                        'Student Enrollment List'}
                      </h3>
                      <p>Currently viewing records for <span className="font-bold">{activeInstForStaff.name}</span></p>
                    </div>
                    {viewingList === 'teacher' && (
                      <button className="org-btn-primary ml-auto" onClick={() => setShowQuickTeacherAdd(!showQuickTeacherAdd)}>
                        <Plus size={16} /> {showQuickTeacherAdd ? 'Close Form' : 'Onboard Teacher'}
                      </button>
                    )}
                  </div>

                  <div className="role-table-container">
                    {viewingList === 'teacher' && showQuickTeacherAdd && (
                      <div className="quick-add-form animate-in slide-in-from-top-2 mb-6">
                        <div className="form-grid-2">
                          <div className="org-field">
                            <label><User size={14} /> Full Name</label>
                            <input
                              className="org-input"
                              placeholder="Teacher Name"
                              value={quickTeacher.name}
                              onChange={e => setQuickTeacher({ ...quickTeacher, name: e.target.value })}
                            />
                          </div>
                          <div className="org-field">
                            <label><Mail size={14} /> Email</label>
                            <input
                              className="org-input"
                              placeholder="teacher@example.com"
                              value={quickTeacher.email}
                              onChange={e => setQuickTeacher({ ...quickTeacher, email: e.target.value })}
                            />
                          </div>
                          <div className="org-field">
                            <label><Lock size={14} /> Password</label>
                            <input
                              type="password"
                              className="org-input"
                              placeholder="••••••••"
                              value={quickTeacher.password}
                              onChange={e => setQuickTeacher({ ...quickTeacher, password: e.target.value })}
                            />
                          </div>
                          <div className="org-field">
                            <label>Initial Status</label>
                            <div className="flex items-center gap-3 mt-2">
                              <div
                                className={`toggle-switch ${quickTeacher.isActive !== false ? 'active' : ''}`}
                                onClick={() => setQuickTeacher({ ...quickTeacher, isActive: quickTeacher.isActive === false ? true : false })}
                              >
                                <div className="toggle-switch-handle"></div>
                              </div>
                              <span className="text-sm font-medium">{quickTeacher.isActive !== false ? 'Active' : 'Inactive'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="org-field mt-4">
                          <label>Assigned {activeInstForStaff?.institutionType === 'university' ? 'Departments' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batches' : 'Grades'}</label>
                          <div className="flex flex-wrap gap-2">
                            {currentSubGroups.map(grade => {
                              const isSelected = quickTeacher.grades.includes(grade);
                              return (
                                <button
                                  key={grade}
                                  className={`grade-tag ${isSelected ? 'active' : ''}`}
                                  onClick={() => {
                                    setQuickTeacher({
                                      ...quickTeacher,
                                      grades: isSelected
                                        ? quickTeacher.grades.filter(g => g !== grade)
                                        : [...quickTeacher.grades, grade]
                                    });
                                  }}
                                >
                                  {isSelected && <Check size={12} />}
                                  {grade}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                          <button className="org-btn-ghost" onClick={() => setShowQuickTeacherAdd(false)}>Cancel</button>
                          <button
                            className="org-btn-primary"
                            disabled={!quickTeacher.email || !quickTeacher.name}
                            onClick={async () => {
                              const payload = {
                                role: 'teacher',
                                organization_id: selectedOrgId,
                                institution_id: activeInstForStaff?.id,
                                institution: { id: activeInstForStaff?.id },
                                name: quickTeacher.name,
                                email: quickTeacher.email,
                                password: quickTeacher.password || "12345678",
                                grades: quickTeacher.grades,
                                isActive: quickTeacher.isActive
                              };

                              try {
                                const response = await createOrgUserApi(payload);
                                if (response.data) {
                                  if (activeInstForStaff) fetchStaff(activeInstForStaff.id);
                                  if (selectedOrgId) fetchCounts(selectedOrgId);
                                }
                                setQuickTeacher({ name: "", email: "", password: "", grades: [], isActive: true });
                                setShowQuickTeacherAdd(false);
                                toast.success("Teacher added successfully");
                              } catch (error: any) {
                                toast.error(error.message || "Failed to save teacher");
                              }
                            }}
                          >
                            Save Teacher
                          </button>
                        </div>
                      </div>
                    )}
                    {['student', 'teacher', 'professor', 'instructor'].includes(viewingList) ? (
                      <div className="grade-accordion">
                        {currentSubGroups.map(grade => {
                          const gradeUsers = Array.isArray(persistedStaff) ? persistedStaff.filter(s => {
                            if (!s || s.role !== viewingList) return false;
                            const instMatch = s.institution_id === activeInstForStaff.id || s.institution?.id === activeInstForStaff.id;
                            if (['teacher', 'professor', 'instructor'].includes(viewingList)) {
                              return instMatch && s.grades?.includes(grade);
                            }
                            return instMatch && s.grade === grade;
                          }) : [];
                          const isExpanded = expandedGrades.has(grade);

                          return (
                            <div key={grade} className={`grade-group ${isExpanded ? 'is-expanded' : ''}`}>
                              <button
                                className="grade-group__header"
                                onClick={() => {
                                  const newSet = new Set(expandedGrades);
                                  if (isExpanded) newSet.delete(grade);
                                  else newSet.add(grade);
                                  setExpandedGrades(newSet);
                                }}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`grade-indicator ${gradeUsers.length > 0 ? 'has-data' : ''}`}>
                                    {['teacher', 'professor', 'instructor'].includes(viewingList) ? <Users2 size={14} /> : <User size={14} />}
                                  </div>
                                  <span className="grade-name">{grade}</span>
                                  {selectedOrgId && Object.values(orgCourseAssignments[selectedOrgId] || {}).some(grades => grades.includes(grade)) && (
                                    <div className="flex gap-2 ml-4">
                                      {courses
                                        .filter(c => orgCourseAssignments[selectedOrgId]?.[c.course_id]?.includes(grade))
                                        .map(c => <span key={c.course_id} className="course-pill-mini">{c.course_name}</span>)}
                                    </div>
                                  )}
                                  <span className="grade-count">{gradeUsers.length} {['teacher', 'professor', 'instructor'].includes(viewingList) ? 'Staff' : 'Students'}</span>
                                </div>
                                <div className={`grade-toggle ${isExpanded ? 'active' : ''}`}>
                                  <Plus size={20} />
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="grade-group__content animate-in slide-in-from-top-2">
                                  <table className="role-table">
                                    <thead>
                                      {['teacher', 'professor', 'instructor'].includes(viewingList) ? (
                                        <tr>
                                          <th>Name</th>
                                          <th>Email</th>
                                          <th>Assigned {activeInstForStaff?.institutionType === 'university' ? 'Departments' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batches' : 'Grades'}</th>
                                          <th>Status</th>
                                          <th>Actions</th>
                                        </tr>
                                      ) : (
                                        <tr>
                                          <th>Name</th>
                                          <th>Reg No.</th>
                                          <th>Academic Year</th>
                                          <th>Status</th>
                                          <th>Actions</th>
                                        </tr>
                                      )}
                                    </thead>
                                    <tbody>
                                      {gradeUsers.length > 0 ? (
                                        gradeUsers.map((item, idx) => (
                                          <tr key={idx}>
                                            {['teacher', 'professor', 'instructor'].includes(viewingList) ? (
                                              <>
                                                <td><span className="font-bold">{item.name || "N/A"}</span></td>
                                                <td><span className="text-sm text-zinc-600">{item.email}</span></td>
                                                <td>
                                                  <div className="flex flex-wrap gap-1">
                                                    {item.grades?.map((g: string) => <span key={g} className="tag-xs">{g}</span>)}
                                                  </div>
                                                </td>
                                              </>
                                            ) : (
                                              <>
                                                <td><span className="font-bold">{item.name || "N/A"}</span></td>
                                                <td><span className="text-zinc-600">{item.registerNo}</span></td>
                                                <td>{item.academicYear}</td>
                                              </>
                                            )}
                                            <td>
                                              <span className={`px-2 py-1 rounded-md text-xs font-bold border ${item.isActive !== false ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'}`}>
                                                {item.isActive !== false ? 'Active' : 'Inactive'}
                                              </span>
                                            </td>
                                            <td>
                                              <div className="flex gap-2">
                                                <button className="inst-action-btn" title="Enroll Courses" onClick={() => handleOpenEnrollmentModal(item)}>
                                                  <BookOpen size={14} />
                                                </button>
                                                <button className="inst-action-btn" onClick={() => handleEditClick(item)}>
                                                  <Pencil size={14} />
                                                </button>
                                                <button className="inst-action-btn inst-action-btn--danger" onClick={async () => {
                                                  if (item.id) {
                                                    await deleteOrgUserApi(item.id);
                                                    setPersistedStaff(prev => Array.isArray(prev) ? prev.filter(s => s.id !== item.id) : []);
                                                    toast.success("Record removed");
                                                  }
                                                }}>
                                                  <Trash2 size={14} />
                                                </button>
                                              </div>
                                            </td>
                                          </tr>
                                        ))
                                      ) : (
                                        <tr>
                                          <td colSpan={4} className="text-center py-8 text-zinc-400">
                                            No {viewingList}s assigned to this grade yet.
                                          </td>
                                        </tr>
                                      )}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <table className="role-table">
                        <thead>
                          {['teacher', 'professor', 'instructor'].includes(viewingList) ? (
                            <tr>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Assigned {activeInstForStaff?.institutionType === 'university' ? 'Departments' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batches' : 'Grades'}</th>
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          ) : (viewingList === 'sr_super' || viewingList === 'super') ? (
                            <tr>
                              <th>Name</th>
                              <th>Email</th>
                              {viewingList === 'super' && <th>Managed Principals</th>}
                              {viewingList === 'sr_super' && <th>Managed Superintendents</th>}
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          ) : ['principal', 'admin', 'hod'].includes(viewingList) ? (
                            <tr>
                              <th>Name</th>
                              <th>Email</th>
                              {viewingList !== 'admin' && (
                                <>
                                  <th>Assigned {activeInstForStaff?.institutionType === 'university' ? 'Departments' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batches' : 'Grades'}</th>
                                </>
                              )}
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          ) : (
                            <tr>
                              <th>Name</th>
                              <th>Reg No.</th>
                              <th>Academic Year</th>
                              <th>Current {activeInstForStaff?.institutionType === 'university' ? 'Department' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batch' : 'Grade'}</th>
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          )}
                        </thead>
                        <tbody>
                          {Array.isArray(persistedStaff) && persistedStaff.filter(s => {
                            if (!s || s.role !== viewingList) return false;
                            return s.institution_id === activeInstForStaff.id || s.institution?.id === activeInstForStaff.id;
                          }).length > 0 ? (
                            persistedStaff
                              .filter(s => {
                                if (!s || s.role !== viewingList) return false;
                                return s.institution_id === activeInstForStaff.id || s.institution?.id === activeInstForStaff.id;
                              })
                              .map((item, idx) => (
                                <tr key={idx}>
                                  {viewingList === 'teacher' || viewingList === 'professor' || viewingList === 'instructor' ? (
                                    <>
                                      <td><span className="font-bold">{item.name || "N/A"}</span></td>
                                      <td>{item.email}</td>
                                      <td>
                                        <div className="flex flex-wrap gap-1">
                                          {item.grades?.map((g: string) => <span key={g} className="tag-xs">{g}</span>)}
                                        </div>
                                      </td>
                                    </>
                                  ) : viewingList === 'sr_super' || viewingList === 'super' ? (
                                    <>
                                      <td><span className="font-bold">{item.name || "N/A"}</span></td>
                                      <td>{item.email}</td>
                                      {viewingList === 'super' && (
                                        <td>
                                          <div className="flex flex-wrap gap-1">
                                            {persistedStaff
                                              .filter(p => p.id !== undefined && item.managed_principals?.includes(p.id))
                                              .map(p => <span key={p.id} className="tag-xs tag-xs--primary">{p.name || p.email}</span>)}
                                            {(!item.managed_principals || item.managed_principals.length === 0) && <span className="text-xs text-zinc-400">None</span>}
                                          </div>
                                        </td>
                                      )}
                                      {viewingList === 'sr_super' && (
                                        <td>
                                          <div className="flex flex-wrap gap-1">
                                            {persistedStaff
                                              .filter(s => s.id !== undefined && item.managed_principals?.includes(s.id))
                                              .map(s => <span key={s.id} className="tag-xs tag-xs--rose">{s.name || s.email}</span>)}
                                            {(!item.managed_principals || item.managed_principals.length === 0) && <span className="text-xs text-zinc-400">None</span>}
                                          </div>
                                        </td>
                                      )}
                                    </>
                                  ) : viewingList === 'principal' || viewingList === 'admin' || viewingList === 'hod' ? (
                                    <>
                                      <td><span className="font-bold">{item.name || "N/A"}</span></td>
                                      <td>{item.email}</td>
                                      {viewingList !== 'admin' && (
                                        <td>
                                          <div className="flex flex-wrap gap-1">
                                            {item.grades?.map((g: string) => <span key={g} className="tag-xs tag-xs--primary">{g}</span>)}
                                          </div>
                                        </td>
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      <td><span className="font-bold">{item.name || "N/A"}</span></td>
                                      <td><span className="text-zinc-600">{item.registerNo}</span></td>
                                      <td>{item.academicYear}</td>
                                      <td><span className="badge badge--primary">{item.grade}</span></td>
                                    </>
                                  )}
                                  <td>
                                    <span className={`px-2 py-1 rounded-md text-xs font-bold border ${item.isActive !== false ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'}`}>
                                      {item.isActive !== false ? 'Active' : 'Inactive'}
                                    </span>
                                  </td>
                                  <td>
                                    <div className="flex gap-2">
                                      <button className="inst-action-btn" title="Enroll Courses" onClick={() => handleOpenEnrollmentModal(item)}>
                                        <BookOpen size={14} />
                                      </button>
                                      <button className="inst-action-btn" onClick={() => setEditingStaff(item)}>
                                        <Pencil size={14} />
                                      </button>
                                      <button className="inst-action-btn inst-action-btn--danger" onClick={async () => {
                                        if (item.id) {
                                          await deleteOrgUserApi(item.id);
                                          setPersistedStaff(prev => Array.isArray(prev) ? prev.filter(s => s.id !== item.id) : []);
                                          toast.success("Record removed");
                                        }
                                      }}>
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                          ) : (
                            <tr>
                              <td colSpan={5} className="text-center py-12 text-zinc-400">
                                No {viewingList}s found for this institution.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              ) : (
                <div className="role-setup-form animate-in slide-in-from-right-4">
                  <button className="role-setup-back" onClick={() => setActiveRoleForm(null)}>
                    <ArrowLeft size={16} /> Back to Roles
                  </button>

                  {activeRoleForm === 'subgroup' && (
                    <div className="space-y-8">
                      <div className="role-setup-header">
                        <Hash className="text-zinc-600" size={32} />
                        <div>
                          <h3>Setup Master Table</h3>
                          <p>Define the {activeInstForStaff?.institutionType === 'university' ? 'Departments' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batches' : 'Grades'} for this institution</p>
                        </div>
                      </div>

                      <div className="multi-form-row animate-in slide-in-from-top-2">
                        <div className="form-grid-2">
                          <div className="org-field">
                            <label><Hash size={14} /> New {activeInstForStaff?.institutionType === 'university' ? 'Department' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batch' : 'Grade'} Name</label>
                            <input
                              className="org-input"
                              placeholder={`e.g. ${activeInstForStaff?.institutionType === 'university' ? 'Computer Science' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Winter Batch' : 'Grade 1'}`}
                              value={newSubGroupName}
                              onChange={e => setNewSubGroupName(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="inst-form-actions mt-4">
                          <button
                            className="org-btn-primary"
                            disabled={!newSubGroupName.trim() || submitting}
                            onClick={async () => {
                              if (!newSubGroupName.trim() || !activeInstForStaff) return;
                              setSubmitting(true);
                              try {
                                await createSubGroupApi({
                                  name: newSubGroupName.trim(),
                                  type: activeInstForStaff.institutionType === 'university' ? 'department' : activeInstForStaff.institutionType === 'bootcamp' ? 'batch' : 'grade',
                                  institution_id: activeInstForStaff.id
                                });
                                toast.success("Added to Master Table");
                                setActiveSubGroups([...activeSubGroups, newSubGroupName.trim()]);
                                setNewSubGroupName("");
                              } catch (err: any) {
                                toast.error(err.message || "Failed to add subgroup");
                              } finally {
                                setSubmitting(false);
                              }
                            }}
                          >
                            {submitting ? "Adding..." : "Add to Master Table"}
                          </button>
                        </div>

                        <div className="mt-8 pt-6 border-t border-zinc-200/50">
                          <h4 className="text-sm font-bold text-zinc-700 mb-4">Current Master Table Entries</h4>
                          <div className="flex flex-wrap gap-3">
                            {activeSubGroups.map(sg => (
                              <div key={sg} className={`master-table-pill master-table-pill--${activeInstForStaff?.institutionType}`}>
                                <div className="pill-icon">
                                  <Hash size={14} />
                                </div>
                                {sg}
                              </div>
                            ))}
                            {activeSubGroups.length === 0 && (
                              <p className="text-sm text-zinc-400 italic">No entries yet. Default values will be used.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {(activeRoleForm === 'principal' || activeRoleForm === 'admin' || activeRoleForm === 'hod') && (
                    <div className="space-y-8">
                      <div className="role-setup-header">
                        <GraduationCap className="text-[#94117a]" size={32} />
                        <div>
                          <h3>Setup {activeRoleForm === 'admin' ? 'Admins' : activeRoleForm === 'hod' ? 'HODs' : 'Principals'}</h3>
                          <p>{activeRoleForm === 'admin' ? 'Assign the primary manager for this institution' : 'Assign leadership for multiple campuses/departments'}</p>
                        </div>
                      </div>

                      {principals.map((p, idx) => (
                        <div key={p.id} className="multi-form-row animate-in slide-in-from-top-2">
                          <div className="multi-form-row__header">
                            <span className="row-number">{activeRoleForm === 'admin' ? 'Institution Admin' : activeRoleForm === 'hod' ? 'HOD' : 'Principal'} #{idx + 1}</span>
                            {principals.length > 1 && (
                              <button className="row-remove" onClick={() => setPrincipals(principals.filter(item => item.id !== p.id))}>
                                <Trash2 size={14} /> Remove
                              </button>
                            )}
                          </div>
                          <div className="form-grid-2">
                            <div className="org-field">
                              <label><User size={14} /> Full Name</label>
                              <input
                                className="org-input"
                                placeholder="John Doe"
                                value={p.name}
                                onChange={e => {
                                  const newList = [...principals];
                                  newList[idx].name = e.target.value;
                                  setPrincipals(newList);
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label><Mail size={14} /> Email Address</label>
                              <input
                                type="email"
                                className="org-input"
                                placeholder="principal@inst.com"
                                value={p.email}
                                onChange={e => {
                                  const newList = [...principals];
                                  newList[idx].email = e.target.value;
                                  setPrincipals(newList);
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label><Lock size={14} /> Password</label>
                              <input
                                type="password"
                                className="org-input"
                                placeholder="••••••••"
                                value={p.password}
                                onChange={e => {
                                  const newList = [...principals];
                                  newList[idx].password = e.target.value;
                                  setPrincipals(newList);
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label>Initial Status</label>
                              <div className="flex items-center gap-3 mt-2">
                                <div
                                  className={`toggle-switch ${p.isActive !== false ? 'active' : ''}`}
                                  onClick={() => {
                                    const newList = [...principals];
                                    newList[idx].isActive = newList[idx].isActive === false ? true : false;
                                    setPrincipals(newList);
                                  }}
                                >
                                  <div className="toggle-switch-handle"></div>
                                </div>
                                <span className="text-sm font-medium">{p.isActive !== false ? 'Active' : 'Inactive'}</span>
                              </div>
                            </div>
                          </div>

                          {activeRoleForm !== 'admin' && (
                            <div className="org-field mt-4">
                              <label>Assigned {activeInstForStaff?.institutionType === 'university' ? 'Departments' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batches' : 'Grades'} (Multiselect)</label>
                              <div className="grades-selector">
                                {currentSubGroups.map(grade => (
                                  <button
                                    key={grade}
                                    className={`grade-tag ${p.grades.includes(grade) ? 'active' : ''}`}
                                    onClick={() => {
                                      const newList = [...principals];
                                      const newGrades = p.grades.includes(grade)
                                        ? p.grades.filter(g => g !== grade)
                                        : [...p.grades, grade];
                                      newList[idx].grades = newGrades;
                                      setPrincipals(newList);
                                    }}
                                  >
                                    {p.grades.includes(grade) && <Check size={12} />}
                                    {grade}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}

                      {activeRoleForm !== 'admin' && (
                        <button className="add-row-btn" onClick={() => setPrincipals([...principals, { id: Date.now(), name: "", email: "", password: "", grades: [], isActive: true }])}>
                          <Plus size={16} /> Add Another {activeRoleForm === 'hod' ? 'HOD' : 'Principal'}
                        </button>
                      )}
                    </div>
                  )}

                  {(activeRoleForm === 'teacher' || activeRoleForm === 'professor' || activeRoleForm === 'instructor') && (
                    <div className="space-y-8">
                      <div className="role-setup-header">
                        <Users2 className="text-emerald-600" size={32} />
                        <div>
                          <h3>Setup {activeRoleForm === 'professor' ? 'Professors' : activeRoleForm === 'instructor' ? 'Instructors' : 'Teachers'}</h3>
                          <p>Onboard multiple academic staff members</p>
                        </div>
                      </div>

                      {teachers.map((t, idx) => (
                        <div key={t.id} className="multi-form-row animate-in slide-in-from-top-2">
                          <div className="multi-form-row__header">
                            <span className="row-number">Teacher #{idx + 1}</span>
                            {teachers.length > 1 && (
                              <button className="row-remove" onClick={() => setTeachers(teachers.filter(item => item.id !== t.id))}>
                                <Trash2 size={14} /> Remove
                              </button>
                            )}
                          </div>
                          <div className="form-grid-2">
                            <div className="org-field">
                              <label><User size={14} /> Full Name</label>
                              <input
                                className="org-input"
                                placeholder="John Doe"
                                value={t.name}
                                onChange={e => {
                                  const newList = [...teachers];
                                  newList[idx].name = e.target.value;
                                  setTeachers(newList);
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label><Mail size={14} /> Email Address</label>
                              <input
                                type="email"
                                className="org-input"
                                placeholder="teacher@inst.com"
                                value={t.email}
                                onChange={e => {
                                  const newList = [...teachers];
                                  newList[idx].email = e.target.value;
                                  setTeachers(newList);
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label><Lock size={14} /> Password</label>
                              <input
                                type="password"
                                className="org-input"
                                placeholder="••••••••"
                                value={t.password}
                                onChange={e => {
                                  const newList = [...teachers];
                                  newList[idx].password = e.target.value;
                                  setTeachers(newList);
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label>Initial Status</label>
                              <div className="flex items-center gap-3 mt-2">
                                <div
                                  className={`toggle-switch ${t.isActive !== false ? 'active' : ''}`}
                                  onClick={() => {
                                    const newList = [...teachers];
                                    newList[idx].isActive = newList[idx].isActive === false ? true : false;
                                    setTeachers(newList);
                                  }}
                                >
                                  <div className="toggle-switch-handle"></div>
                                </div>
                                <span className="text-sm font-medium">{t.isActive !== false ? 'Active' : 'Inactive'}</span>
                              </div>
                            </div>
                          </div>

                          <div className="org-field mt-4">
                            <label>Assigned {activeInstForStaff?.institutionType === 'university' ? 'Departments' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batches' : 'Grades'}</label>
                            <div className="grades-selector">
                              {currentSubGroups.map(grade => (
                                <button
                                  key={grade}
                                  className={`grade-tag grade-tag--emerald ${t.grades.includes(grade) ? 'active' : ''}`}
                                  onClick={() => {
                                    const newList = [...teachers];
                                    const newGrades = t.grades.includes(grade)
                                      ? t.grades.filter(g => g !== grade)
                                      : [...t.grades, grade];
                                    newList[idx].grades = newGrades;
                                    setTeachers(newList);
                                  }}
                                >
                                  {t.grades.includes(grade) && <Check size={12} />}
                                  {grade}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="org-field mt-4">
                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 block flex items-center gap-2">
                              <BookOpen size={16} className="text-[#94117a]" />
                              Assigned Courses
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
                              {(() => {
                                const licensedCourseIds = Array.isArray(activeInstForStaff?.courses)
                                  ? activeInstForStaff.courses.map((co: any) => co.course_id)
                                  : (organizations
                                      .flatMap((org: any) => org.institutions || [])
                                      .find((inst: any) => inst.id === activeInstForStaff?.id)?.courses || [])
                                    .map((co: any) => co.course_id);
                                return courses.filter(c => licensedCourseIds.includes(c.course_id));
                              })().map(c => {
                                const isSelected = t.course_ids?.includes(c.course_id);
                                return (
                                  <div
                                    key={c.course_id}
                                    className={`p-3 rounded-lg border text-sm flex items-center justify-between cursor-pointer transition-all ${
                                      isSelected
                                        ? "border-[#94117a] bg-[#fbf2f9]/50 text-[#7c1d6f] font-medium"
                                        : "border-zinc-200 bg-white hover:border-[#e5b3d1] hover:bg-[#fbf2f9]/20"
                                    }`}
                                    onClick={() => {
                                      const ids = t.course_ids || [];
                                      const newList = [...teachers];
                                      newList[idx].course_ids = isSelected ? ids.filter(id => id !== c.course_id) : [...ids, c.course_id];
                                      setTeachers(newList);
                                    }}
                                  >
                                    <div className="flex items-center gap-2">
                                      <BookOpen size={14} className={isSelected ? "text-[#94117a]" : "text-zinc-400"} />
                                      <span>{c.course_name}</span>
                                    </div>
                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                                      isSelected ? "border-[#94117a] bg-[#94117a] text-white" : "border-zinc-300"
                                    }`}>
                                      {isSelected && <Check size={12} />}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}

                      <button className="add-row-btn" onClick={() => setTeachers([...teachers, { id: Date.now(), name: "", email: "", password: "", grades: [], isActive: true, course_ids: [] }])}>
                        <Plus size={16} /> Add Another Teacher
                      </button>
                    </div>
                  )}

                  {activeRoleForm === 'student' && (
                    <div className="space-y-6">
                      <div className="role-setup-header">
                        <User className="text-[#94117a]" size={32} />
                        <div className="flex-1">
                          <h3>Student Registration</h3>
                          <p>Manage enrollments for <span className="font-bold">{activeInstForStaff?.name}</span></p>
                        </div>
                        <div className="flex items-center gap-3">
                          <select
                            className="org-input w-48"
                            value={filterGrade}
                            onChange={e => setFilterGrade(e.target.value)}
                          >
                            <option value="">Select {activeInstForStaff?.institutionType === 'university' ? 'Department' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batch' : 'Grade'}</option>
                            {currentSubGroups.map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                          <button className="org-btn-primary" onClick={() => setShowQuickAdd(true)}>
                            <Plus size={16} /> Add New Student
                          </button>
                        </div>
                      </div>

                      {showQuickAdd && (
                        <div className="quick-add-form animate-in slide-in-from-top-2">
                          <div className="form-grid-2">
                            <div className="org-field">
                              <label>Full Name</label>
                              <input
                                className="org-input"
                                placeholder="Student Name"
                                value={quickStudent.name}
                                onChange={e => setQuickStudent({ ...quickStudent, name: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>Reg No.</label>
                              <input
                                className="org-input"
                                placeholder="REG-001"
                                value={quickStudent.registerNo}
                                onChange={e => setQuickStudent({ ...quickStudent, registerNo: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>Password</label>
                              <input
                                type="password"
                                className="org-input"
                                placeholder="••••••••"
                                value={quickStudent.password}
                                onChange={e => setQuickStudent({ ...quickStudent, password: e.target.value })}
                              />
                            </div>
                            <div className="org-field">
                              <label>Year</label>
                              <select
                                className="org-input"
                                value={quickStudent.academicYear}
                                onChange={e => setQuickStudent({ ...quickStudent, academicYear: e.target.value })}
                              >
                                <option value={previousYearStr}>{previousYearStr}</option>
                                <option value={currentYearStr}>{currentYearStr}</option>
                              </select>
                            </div>
                            <div className="org-field">
                              <label>Target {activeInstForStaff?.institutionType === 'university' ? 'Department' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batch' : 'Grade'}</label>
                              <select
                                className="org-input"
                                value={quickStudent.grade || ""}
                                onChange={e => setQuickStudent({ ...quickStudent, grade: e.target.value })}
                              >
                                <option value="">Select {activeInstForStaff?.institutionType === 'university' ? 'Department' : activeInstForStaff?.institutionType === 'bootcamp' ? 'Batch' : 'Grade'}</option>
                                {currentSubGroups.map(g => <option key={g} value={g}>{g}</option>)}
                              </select>
                            </div>
                            <div className="org-field col-span-2">
                              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 block flex items-center gap-2">
                                <BookOpen size={16} className="text-[#94117a]" />
                                Assigned Courses
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
                                {(() => {
                                  const licensedCourseIds = Array.isArray(activeInstForStaff?.courses)
                                    ? activeInstForStaff.courses.map((co: any) => co.course_id)
                                    : (organizations
                                        .flatMap((org: any) => org.institutions || [])
                                        .find((inst: any) => inst.id === activeInstForStaff?.id)?.courses || [])
                                      .map((co: any) => co.course_id);
                                  return courses.filter(c => licensedCourseIds.includes(c.course_id));
                                })().map(c => {
                                  const isSelected = quickStudent.course_ids?.includes(c.course_id);
                                  return (
                                    <div
                                      key={c.course_id}
                                      className={`p-3 rounded-lg border text-sm flex items-center justify-between cursor-pointer transition-all ${
                                        isSelected
                                          ? "border-[#94117a] bg-[#fbf2f9]/50 text-[#7c1d6f] font-medium"
                                          : "border-zinc-200 bg-white hover:border-[#e5b3d1] hover:bg-[#fbf2f9]/20"
                                      }`}
                                      onClick={() => {
                                        const ids = quickStudent.course_ids || [];
                                        setQuickStudent({
                                          ...quickStudent,
                                          course_ids: isSelected ? ids.filter(id => id !== c.course_id) : [...ids, c.course_id]
                                        });
                                      }}
                                    >
                                      <div className="flex items-center gap-2">
                                        <BookOpen size={14} className={isSelected ? "text-[#94117a]" : "text-zinc-400"} />
                                        <span>{c.course_name}</span>
                                      </div>
                                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                                        isSelected ? "border-[#94117a] bg-[#94117a] text-white" : "border-zinc-300"
                                      }`}>
                                        {isSelected && <Check size={12} />}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                            <div className="org-field">
                              <label>Initial Status</label>
                              <div className="flex items-center gap-3 mt-2">
                                <div
                                  className={`toggle-switch ${quickStudent.isActive ? 'active' : ''}`}
                                  onClick={() => setQuickStudent({ ...quickStudent, isActive: !quickStudent.isActive })}
                                >
                                  <div className="toggle-switch-handle"></div>
                                </div>
                                <span className="text-sm font-medium">{quickStudent.isActive ? 'Active' : 'Inactive'}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex justify-end gap-2 mt-4">
                            <button className="org-btn-ghost" onClick={() => setShowQuickAdd(false)}>Cancel</button>
                            <button
                              className="org-btn-primary"
                              disabled={!quickStudent.registerNo || !quickStudent.grade}
                              onClick={async () => {
                                const payload = {
                                  role: 'student',
                                  organization_id: selectedOrgId,
                                  institution_id: activeInstForStaff?.id,
                                  institution: { id: activeInstForStaff?.id },
                                  name: quickStudent.name,
                                  registerNo: quickStudent.registerNo,
                                  password: quickStudent.password || "12345678",
                                  grade: quickStudent.grade,
                                  academicYear: quickStudent.academicYear,
                                  course_ids: quickStudent.course_ids,
                                  isActive: quickStudent.isActive
                                };

                                try {
                                  const response = await createOrgUserApi(payload);
                                  const savedUser = response.data;

                                  if (savedUser) {
                                    if (activeInstForStaff) fetchStaff(activeInstForStaff.id);
                                    if (selectedOrgId) fetchCounts(selectedOrgId);
                                  }

                                  setQuickStudent({ name: "", registerNo: "", password: "", academicYear: currentYearStr, course_ids: [], grade: "", isActive: true });
                                  setShowQuickAdd(false);
                                  toast.success("Student added successfully");
                                } catch (error: any) {
                                  console.error("Save error:", error);
                                  toast.error(error.message || "Failed to save student");
                                }
                              }}
                            >
                              Save Student
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="role-table-container mt-6">
                        <table className="role-table">
                          <thead>
                            <tr>
                              <th>Name</th>
                              <th>Reg No.</th>
                              <th>Academic Year</th>
                              <th>Grade</th>
                              <th>Assigned Course</th>
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Array.isArray(persistedStaff) && persistedStaff.filter(s =>
                              s && s.role === 'student' &&
                              (!filterGrade || s.grade === filterGrade)
                            ).length > 0 ? (
                              persistedStaff
                                .filter(s =>
                                  s && s.role === 'student' &&
                                  (!filterGrade || s.grade === filterGrade)
                                )
                                .map((item, idx) => (
                                  <tr key={idx}>
                                    <td><span className="font-bold">{item.name || "N/A"}</span></td>
                                    <td><span className="text-zinc-600">{item.registerNo}</span></td>
                                    <td>{item.academicYear}</td>
                                    <td><span className="badge badge--primary">{item.grade}</span></td>
                                    <td>
                                      <div className="flex flex-wrap gap-1">
                                        {item.enrollments?.filter(e => e.status === 'active').map(enr => (
                                          <span
                                            key={enr.id}
                                            className={`tag-xs ${enr.type === 'assigned' ? 'tag-xs--primary' : 'tag-xs--primary'}`}
                                            title={enr.type === 'assigned' ? 'Assigned via Grade' : 'Directly Enrolled'}
                                          >
                                            {enr.course?.course_name || 'Course'}
                                          </span>
                                        ))}

                                        {(!item.enrollments || item.enrollments.filter(e => e.status === 'active').length === 0) && (
                                          <span className="text-xs text-zinc-400">None</span>
                                        )}
                                      </div>
                                    </td>
                                    <td>
                                      <div
                                        className={`toggle-switch ${item.isActive !== false ? 'active' : ''}`}
                                        onClick={() => handleToggleUserStatus(item)}
                                        title={item.isActive !== false ? "Active" : "Inactive"}
                                      >
                                        <div className="toggle-switch-handle"></div>
                                      </div>
                                    </td>
                                    <td>
                                      <div className="flex gap-2">
                                        <button className="inst-action-btn" onClick={() => setEditingStaff(item)}>
                                          <Pencil size={14} />
                                        </button>
                                        <button className="inst-action-btn inst-action-btn--danger" onClick={async () => {
                                          if (item.id) {
                                            await deleteOrgUserApi(item.id);
                                            setPersistedStaff(persistedStaff.filter(s => s.id !== item.id));
                                            toast.success("Record removed");
                                          }
                                        }}>
                                          <Trash2 size={14} />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))
                            ) : (
                              <tr>
                                <td colSpan={7} className="text-center py-12 text-zinc-400">
                                  {filterGrade ? `No students found for ${filterGrade}` : "Select a grade to view students or add a new one."}
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {(activeRoleForm === 'sr_super' || activeRoleForm === 'super') && (
                    <div className="space-y-8">
                      <div className="role-setup-header">
                        <Shield className={activeRoleForm === 'sr_super' ? "text-rose-600" : "text-orange-600"} size={32} />
                        <div>
                          <h3>Setup {activeRoleForm === 'sr_super' ? "Sr. Superintendents" : "Superintendents"}</h3>
                          <p>Add multiple administrative oversight roles</p>
                        </div>
                      </div>

                      {(activeRoleForm === 'sr_super' ? srSupers : supers).map((item, idx) => (
                        <div key={item.id} className="multi-form-row animate-in slide-in-from-top-2">
                          <div className="multi-form-row__header">
                            <span className="row-number">{activeRoleForm === 'sr_super' ? 'Sr. Super' : 'Super'} #{idx + 1}</span>
                            {(activeRoleForm === 'sr_super' ? srSupers : supers).length > 1 && (
                              <button className="row-remove" onClick={() => {
                                if (activeRoleForm === 'sr_super') setSrSupers(srSupers.filter(s => s.id !== item.id));
                                else setSupers(supers.filter(s => s.id !== item.id));
                              }}>
                                <Trash2 size={14} /> Remove
                              </button>
                            )}
                          </div>
                          <div className="form-grid-2">
                            <div className="org-field">
                              <label><User size={14} /> Full Name</label>
                              <input
                                className="org-input"
                                placeholder="Admin Name"
                                value={item.name}
                                onChange={e => {
                                  if (activeRoleForm === 'sr_super') {
                                    const newList = [...srSupers];
                                    newList[idx].name = e.target.value;
                                    setSrSupers(newList);
                                  } else {
                                    const newList = [...supers];
                                    newList[idx].name = e.target.value;
                                    setSupers(newList);
                                  }
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label><Mail size={14} /> Email Address</label>
                              <input
                                type="email"
                                className="org-input"
                                placeholder="admin@inst.com"
                                value={item.email}
                                onChange={e => {
                                  if (activeRoleForm === 'sr_super') {
                                    const newList = [...srSupers];
                                    newList[idx].email = e.target.value;
                                    setSrSupers(newList);
                                  } else {
                                    const newList = [...supers];
                                    newList[idx].email = e.target.value;
                                    setSupers(newList);
                                  }
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label><Lock size={14} /> Password</label>
                              <input
                                type="password"
                                className="org-input"
                                placeholder="••••••••"
                                value={item.password}
                                onChange={e => {
                                  if (activeRoleForm === 'sr_super') {
                                    const newList = [...srSupers];
                                    newList[idx].password = e.target.value;
                                    setSrSupers(newList);
                                  } else {
                                    const newList = [...supers];
                                    newList[idx].password = e.target.value;
                                    setSupers(newList);
                                  }
                                }}
                              />
                            </div>
                            <div className="org-field">
                              <label>Initial Status</label>
                              <div className="flex items-center gap-3 mt-2">
                                <div
                                  className={`toggle-switch ${item.isActive !== false ? 'active' : ''}`}
                                  onClick={() => {
                                    if (activeRoleForm === 'sr_super') {
                                      const newList = [...srSupers];
                                      newList[idx].isActive = newList[idx].isActive === false ? true : false;
                                      setSrSupers(newList);
                                    } else {
                                      const newList = [...supers];
                                      newList[idx].isActive = newList[idx].isActive === false ? true : false;
                                      setSupers(newList);
                                    }
                                  }}
                                >
                                  <div className="toggle-switch-handle"></div>
                                </div>
                                <span className="text-sm font-medium">{item.isActive !== false ? 'Active' : 'Inactive'}</span>
                              </div>
                            </div>
                          </div>

                          {activeRoleForm === 'super' && (
                            <div className="org-field mt-4">
                              <label>Assigned Principals</label>
                              <p className="text-xs text-zinc-500 mb-2">Select the principals managed by this superintendent</p>
                              <div className="flex flex-wrap gap-2">
                                <div className="principal-select-grid mt-2">
                                  {persistedStaff
                                    .filter(p => p.role === 'principal' && (p.institution_id === activeInstForStaff?.id || p.institution?.id === activeInstForStaff?.id))
                                    .map(p => {
                                      const isSelected = (item as any).managed_principals?.includes(p.id);
                                      return (
                                        <div
                                          key={p.id}
                                          className={`principal-mini-card ${isSelected ? 'active' : ''}`}
                                          onClick={() => {
                                            const newList = [...supers];
                                            const currentManaged = (newList[idx] as any).managed_principals || [];
                                            newList[idx] = {
                                              ...newList[idx],
                                              managed_principals: isSelected
                                                ? currentManaged.filter((id: any) => id !== p.id)
                                                : [...currentManaged, p.id]
                                            };
                                            setSupers(newList);
                                          }}
                                        >
                                          <div className="flex items-center justify-between mb-1">
                                            <span className="font-bold text-sm">{p.name || "N/A"}</span>
                                            {isSelected && <Check size={14} className="text-orange-600" />}
                                          </div>
                                          <div className="flex flex-wrap gap-1">
                                            {p.grades?.map((g: string) => <span key={g} className="tag-xxs">{g}</span>)}
                                            {(!p.grades || p.grades.length === 0) && <span className="text-[10px] text-zinc-400 italic">No grades</span>}
                                          </div>
                                        </div>
                                      );
                                    })}
                                </div>
                                {persistedStaff.filter(p => p.role === 'principal' && (p.institution_id === activeInstForStaff?.id || p.institution?.id === activeInstForStaff?.id)).length === 0 && (
                                  <span className="text-xs text-zinc-400 italic">No principals registered yet to assign.</span>
                                )}
                              </div>
                            </div>
                          )}

                          {activeRoleForm === 'sr_super' && (
                            <div className="org-field mt-4">
                              <label>Managed Superintendents</label>
                              <p className="text-xs text-zinc-500 mb-2">Select the superintendents monitored by this Sr. Superintendent (Default: All)</p>
                              <div className="principal-select-grid mt-2">
                                {persistedStaff
                                  .filter(s => s.role === 'super' && (s.institution_id === activeInstForStaff?.id || s.institution?.id === activeInstForStaff?.id))
                                  .map(s => {
                                    const isSelected = (item as any).managed_principals?.includes(s.id);
                                    return (
                                      <div
                                        key={s.id}
                                        className={`principal-mini-card ${isSelected ? 'active' : ''}`}
                                        onClick={() => {
                                          const newList = [...srSupers];
                                          const currentManaged = (newList[idx] as any).managed_principals || [];
                                          newList[idx] = {
                                            ...newList[idx],
                                            managed_principals: isSelected
                                              ? currentManaged.filter((id: any) => id !== s.id)
                                              : [...currentManaged, s.id]
                                          };
                                          setSrSupers(newList);
                                        }}
                                      >
                                        <div className="flex items-center justify-between mb-1">
                                          <span className="font-bold text-sm">{s.name || "N/A"}</span>
                                          {isSelected && <Check size={14} className="text-rose-600" />}
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                          <span className="tag-xxs">Superintendent</span>
                                        </div>
                                      </div>
                                    );
                                  })}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}

                      <button className="add-row-btn" onClick={() => {
                        if (activeRoleForm === 'sr_super') setSrSupers([...srSupers, { id: Date.now(), name: "", email: "", password: "", managed_principals: [], isActive: true }]);
                        else setSupers([...supers, { id: Date.now(), name: "", email: "", password: "", managed_principals: [], isActive: true }]);
                      }}>
                        <Plus size={16} /> Add Another Administrator
                      </button>
                    </div>
                  )}

                  <div className="role-setup-actions">
                    <button className="org-btn-ghost" onClick={() => setActiveRoleForm(null)}>Cancel</button>
                    <button className="org-btn-primary" onClick={async () => {
                      if (!activeInstForStaff || !activeRoleForm) return;

                      setSubmitting(true);
                      try {
                        const newRecords: any[] = [];
                        if (activeRoleForm === 'principal' || activeRoleForm === 'admin' || activeRoleForm === 'hod') {
                          principals.forEach(({ id, ...p }) => newRecords.push({ ...p, role: activeRoleForm, organization_id: selectedOrgId, institution_id: activeInstForStaff.id }));
                        } else if (activeRoleForm === 'teacher' || activeRoleForm === 'professor' || activeRoleForm === 'instructor') {
                          teachers.forEach(({ id, ...t }) => newRecords.push({ ...t, role: activeRoleForm, organization_id: selectedOrgId, institution_id: activeInstForStaff.id }));
                        } else if (activeRoleForm === 'student') {
                          setActiveRoleForm(null);
                          setViewingList('student');
                          return;
                        } else if (activeRoleForm === 'sr_super') {
                          srSupers.forEach(({ id, ...s }) => newRecords.push({ ...s, role: 'sr_super', organization_id: selectedOrgId, institution_id: activeInstForStaff.id }));
                        } else if (activeRoleForm === 'super') {
                          supers.forEach(({ id, ...s }) => newRecords.push({ ...s, role: 'super', organization_id: selectedOrgId, institution_id: activeInstForStaff.id }));
                        }

                        // Save all records to backend
                        const responses = await Promise.all(
                          newRecords.map(data => createOrgUserApi(data))
                        );

                        const savedUsers = responses.map(r => r.data);
                        setPersistedStaff(prev => Array.isArray(prev) ? [...prev, ...savedUsers] : [...savedUsers]);
                        toast.success(`${activeRoleForm.charAt(0).toUpperCase() + activeRoleForm.slice(1)} configuration saved!`);

                        if (activeRoleForm === 'teacher' || activeRoleForm === 'student') {
                          setViewingList(activeRoleForm);
                          setActiveRoleForm(null);
                        } else {
                          setActiveRoleForm(null);
                        }
                      } catch (error) {
                        toast.error("Failed to save configuration");
                        console.error(error);
                      } finally {
                        setSubmitting(false);
                      }
                    }}>
                      {submitting ? <Loader2 className="animate-spin" size={18} /> : "Save Configuration"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="staff-modal__footer">
              <button className="org-btn-ghost" onClick={() => {
                setActiveInstForStaff(null);
                setActiveRoleForm(null);
              }}>Close</button>
              {!activeRoleForm && (
                <button className="org-btn-primary" onClick={() => {
                  toast.success("Initial setup template applied!");
                  setActiveInstForStaff(null);
                }}>
                  Apply Default Template
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Assign Course Modal */}
      {showAssignCourseModal && selectedOrg && (
        <div className="staff-modal-overlay">
          <div className="staff-modal animate-in zoom-in-95" style={{ maxWidth: '600px' }}>
            <div className="staff-modal__header">
              <div>
                <h2 className="staff-modal__title">Assign Courses</h2>
                <p className="staff-modal__subtitle">Assign courses to <span className="font-bold text-[#94117a]">{selectedOrg.name}</span></p>
              </div>
              <button className="staff-modal__close" onClick={() => setShowAssignCourseModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="staff-modal__content">
              {loadingCourses ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin text-[#94117a]" />
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {!activeInstForStaff && (
                    <div className="org-field">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">
                        Target Institution (Optional - Leave blank for all)
                      </label>
                      <select
                        className="org-input"
                        value={modalSelectedInstId || ""}
                        onChange={(e) => {
                          setModalSelectedInstId(e.target.value ? Number(e.target.value) : null);
                        }}
                      >
                        <option value="">All Institutions</option>
                        {selectedOrg.institutions.map(inst => (
                          <option key={inst.id} value={inst.id}>{inst.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Search Bar */}
                  <div className="org-search-wrap">
                    <Search className="org-search-icon" size={18} />
                    <input
                      className="org-input org-search-input"
                      placeholder="Search courses by name or category..."
                      value={courseSearchQuery}
                      onChange={e => setCourseSearchQuery(e.target.value)}
                    />
                  </div>

                  <div className="course-selection-list">
                    {!Array.isArray(courses) ? (
                      <div className="text-center py-12">
                        <Loader2 className="animate-spin mx-auto text-zinc-300 mb-4" size={40} />
                        <p className="text-zinc-500 font-medium">Loading courses...</p>
                      </div>
                    ) : courses.filter(c =>
                      c.course_name.toLowerCase().includes(courseSearchQuery.toLowerCase()) ||
                      c.category?.name?.toLowerCase().includes(courseSearchQuery.toLowerCase())
                    ).length === 0 ? (
                      <div className="text-center py-12">
                        <Info size={40} className="mx-auto text-zinc-300 mb-4" />
                        <p className="text-zinc-500 font-medium">No courses found matching your search.</p>
                      </div>
                    ) : (
                      courses
                        .filter(c =>
                          c.course_name.toLowerCase().includes(courseSearchQuery.toLowerCase()) ||
                          c.category?.name?.toLowerCase().includes(courseSearchQuery.toLowerCase())
                        )
                        .map(course => {
                          const isSelected = !!selectedCourseAssignments[course.course_id];
                          const selectedGrades = selectedCourseAssignments[course.course_id] || [];
                          
                          const targetInst = modalSelectedInstId 
                            ? selectedOrg.institutions.find(i => i.id === modalSelectedInstId)
                            : activeInstForStaff;
                            
                          const isAlreadyAssigned = targetInst?.courses?.some((c: any) => c.course_id === course.course_id);

                          return (
                            <div
                              key={course.course_id}
                              className={`course-selection-card ${isSelected ? 'active' : ''} ${isAlreadyAssigned ? 'is-assigned' : ''}`}
                            >
                              <div
                                className="course-selection-card__header"
                                onClick={() => {
                                  setSelectedCourseAssignments(prev => {
                                    const next = { ...prev };
                                    if (isSelected) delete next[course.course_id];
                                    else next[course.course_id] = []; // Default to no grades
                                    return next;
                                  });
                                }}
                              >
                                <div className="course-selection-card__info">
                                  <div className="flex items-center gap-2">
                                    <span className="course-selection-card__name">{course.course_name}</span>
                                    {isAlreadyAssigned && (
                                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200 uppercase tracking-tighter">
                                        Already Assigned
                                      </span>
                                    )}
                                  </div>
                                  {course.category?.name && (
                                    <span className="course-selection-card__cat">{course.category.name}</span>
                                  )}
                                </div>
                                <div className={`course-selection-card__check ${isSelected ? 'checked' : ''}`}>
                                  {isSelected ? <Check size={16} /> : <Plus size={16} />}
                                </div>
                              </div>

                              {isSelected && (
                                <div className="course-grade-selection animate-in fade-in slide-in-from-top-2">
                                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">
                                    Assigned Grades
                                  </label>
                                  <div className="flex flex-wrap gap-1.5">
                                    {currentSubGroups.map(grade => {
                                      const isGradeSelected = selectedGrades.includes(grade);
                                      return (
                                        <button
                                          key={grade}
                                          className={`course-grade-pill ${isGradeSelected ? 'active' : ''}`}
                                          onClick={() => {
                                            setSelectedCourseAssignments(prev => ({
                                              ...prev,
                                              [course.course_id]: isGradeSelected
                                                ? selectedGrades.filter(g => g !== grade)
                                                : [...selectedGrades, grade]
                                            }));
                                          }}
                                        >
                                          {grade.replace("Grade ", "G")}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <div className="mt-3 pt-3 border-t border-[#e5b3d1] flex flex-col gap-3">
                                    <div className="flex justify-between items-center">
                                      <div className="flex flex-col gap-1">
                                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">License Expiration (Optional)</label>
                                        <input 
                                          type="date" 
                                          className="org-input !py-1 !px-2 !h-auto text-xs w-[130px]"
                                          value={selectedCourseExpirations[course.course_id] || ""}
                                          onChange={(e) => {
                                            setSelectedCourseExpirations(prev => ({
                                              ...prev,
                                              [course.course_id]: e.target.value || null
                                            }));
                                          }}
                                        />
                                      </div>
                                      <div className="flex gap-4">
                                    <button
                                      className="text-[11px] font-bold text-[#94117a] hover:underline"
                                      onClick={() => {
                                        setSelectedCourseAssignments(prev => ({
                                          ...prev,
                                          [course.course_id]: [...currentSubGroups]
                                        }));
                                      }}
                                    >
                                      Select All
                                    </button>
                                    <button
                                      className="text-[11px] font-bold text-zinc-400 hover:text-zinc-600 underline"
                                      onClick={() => {
                                        setSelectedCourseAssignments(prev => ({
                                          ...prev,
                                          [course.course_id]: []
                                        }));
                                      }}
                                    >
                                      Clear All
                                    </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="staff-modal__footer">
              <button className="org-btn-ghost" onClick={() => setShowAssignCourseModal(false)}>Cancel</button>
              <button
                className="org-btn-primary"
                onClick={handleAssignCourses}
                disabled={submittingAssignment}
              >
                {submittingAssignment ? "Assigning..." : "Assign Courses"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enroll Course Modal */}
      {showEnrollModal && selectedUserForEnroll && (
        <div className="staff-modal-overlay">
          <div className="staff-modal animate-in zoom-in-95" style={{ maxWidth: '700px' }}>
            <div className="staff-modal__header">
              <div>
                <h2 className="staff-modal__title">Individual Course Enrollment</h2>
                <p className="staff-modal__subtitle">
                  Managing enrollments for <span className="font-bold text-[#94117a]">{selectedUserForEnroll.name}</span>
                  ({selectedUserForEnroll.registerNo || selectedUserForEnroll.email})
                </p>
              </div>
              <button className="staff-modal__close" onClick={() => setShowEnrollModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="staff-modal__content">
              <div className="flex flex-col gap-6">
                {/* Current Enrollments */}
                <div className="enrollment-section">
                  <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4">Current Individual Enrollments</h3>
                  {loadingUserEnrollments ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="w-6 h-6 animate-spin text-[#94117a]" />
                    </div>
                  ) : userIndividualEnrollments.length === 0 ? (
                    <div className="bg-zinc-50 rounded-lg border border-dashed border-zinc-200 p-6 text-center">
                      <p className="text-zinc-400 text-sm">No individual enrollments found for this user.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3">
                      {userIndividualEnrollments.map((enr: any) => {
                        const enrolledUsers = courseStudents[enr.course_id] || [];
                        const enrolledStudents = enrolledUsers.filter((u: any) => u.role === 'student');
                        const isPrincipalView = selectedUserForEnroll?.role === 'principal' || selectedUserForEnroll?.role === 'instructor admin' || selectedUserForEnroll?.role === 'instructor_admin' || selectedUserForEnroll?.role === 'instructor';
                        const enrolledStaff = enrolledUsers.filter((u: any) => u.role !== 'student' && u.role !== 'principal' && u.role !== 'instructor admin' && u.role !== 'instructor_admin' && u.role !== 'instructor');
                        return (
                          <div key={enr.course_id} className="flex flex-col gap-2 bg-[#fbf2f9] border border-[#e5b3d1] p-3 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-bold text-[#7c1d6f] flex items-center gap-2">
                                  {enr.course_name}
                                  {isPrincipalView && (
                                    <div className="flex gap-1">
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#f4e1ef] text-[#94117a] font-bold border border-[#e5b3d1]">
                                        {enrolledStudents.length} Students
                                      </span>
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold border border-emerald-200">
                                        {enrolledStaff.length} Staff
                                      </span>
                                    </div>
                                  )}
                                </span>
                                <span className="text-xs text-[#94117a]">Enrolled on {new Date(enr.enrolled_at).toLocaleDateString()}</span>
                              </div>
                              {!isPrincipalView && (
                                <button
                                  className="text-rose-500 hover:bg-rose-100 p-2 rounded-md transition-colors"
                                  onClick={() => handleUnenrollUser(enr.course_id)}
                                  disabled={submittingEnrollment}
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                            {isPrincipalView && enrolledStudents.length > 0 && (
                              <div className="mt-1 pt-2 border-t border-[#e5b3d1] flex flex-col gap-1">
                                <span className="text-xs font-bold text-[#94117a]">Students enrolled in this course:</span>
                                <div className="flex flex-wrap gap-1">
                                  {enrolledStudents.map((student: any) => (
                                    <span key={student.id} className="tag-xs tag-xs--primary" title={`Grade: ${student.grade || 'N/A'}`}>
                                      {student.name} ({student.grade || 'N/A'})
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                            {isPrincipalView && enrolledStaff.length > 0 && (
                              <div className="mt-1 pt-2 border-t border-emerald-100 flex flex-col gap-1">
                                <span className="text-xs font-bold text-emerald-700">Staff enrolled in this course:</span>
                                <div className="flex flex-wrap gap-1">
                                  {enrolledStaff.map((staff: any) => (
                                    <span key={staff.id} className="tag-xs tag-xs--emerald" title={`Role: ${staff.role || 'N/A'}`}>
                                      {staff.name} ({staff.role || 'N/A'})
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {!(selectedUserForEnroll?.role === 'principal' || selectedUserForEnroll?.role === 'instructor admin' || selectedUserForEnroll?.role === 'instructor_admin' || selectedUserForEnroll?.role === 'instructor') && (
                  <>
                    <div className="h-px bg-zinc-100"></div>

                    {/* Available Courses to Enroll */}
                    <div className="enrollment-section">
                      <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4">Available Courses</h3>
                      <div className="org-search-wrap mb-4">
                        <Search className="org-search-icon" size={16} />
                        <input
                          className="org-input org-search-input py-2 text-sm"
                          placeholder="Search available courses..."
                          value={courseSearchQuery}
                          onChange={e => setCourseSearchQuery(e.target.value)}
                        />
                      </div>

                      <div className="max-h-[300px] overflow-y-auto pr-2 flex flex-col gap-2">
                        {(() => {
                          const userInstId = selectedUserForEnroll?.institution_id || selectedUserForEnroll?.institution?.id;
                          const userInstitution = organizations
                            .flatMap((org: any) => org.institutions || [])
                            .find((inst: any) => inst.id === userInstId);
                          const licensedCourseIds = Array.isArray(userInstitution?.courses)
                            ? userInstitution.courses.map((c: any) => c.course_id)
                            : [];

                          return courses
                            .filter(c =>
                              licensedCourseIds.includes(c.course_id) &&
                              !userIndividualEnrollments.some(enr => enr.course_id === c.course_id) &&
                              (c.course_name.toLowerCase().includes(courseSearchQuery.toLowerCase()) ||
                                c.category?.name?.toLowerCase().includes(courseSearchQuery.toLowerCase()))
                            )
                            .map(course => (
                              <div key={course.course_id} className="flex items-center justify-between border border-zinc-200 p-3 rounded-lg hover:border-[#e5b3d1] hover:bg-[#fbf2f9]/30 transition-all group">
                                <div>
                                  <span className="font-medium text-zinc-700 group-hover:text-[#94117a]">{course.course_name}</span>
                                  <span className="text-xs text-zinc-400 block">{course.category?.name || "General"}</span>
                                </div>
                                <button
                                  className="bg-[#94117a] text-white px-3 py-1.5 rounded-md text-xs font-bold hover:bg-[#7c1d6f] disabled:opacity-50 transition-colors"
                                  onClick={() => handleEnrollUser(course.course_id)}
                                  disabled={submittingEnrollment}
                                >
                                  {submittingEnrollment ? <Loader2 size={14} className="animate-spin" /> : "Enroll Now"}
                                </button>
                              </div>
                            ))
                        })()}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="staff-modal__footer">
              <button className="org-btn-ghost" onClick={() => setShowEnrollModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Licenses Modal */}
      {activeInstForLicenses && (
        <div className="staff-modal-overlay">
          <div className="staff-modal animate-in zoom-in-95" style={{ maxWidth: '700px' }}>
            <div className="staff-modal__header">
              <div>
                <h2 className="staff-modal__title">Manage Course Licenses</h2>
                <p className="staff-modal__subtitle">Manage access for <span className="font-bold text-[#94117a]">{activeInstForLicenses.name}</span></p>
              </div>
              <button className="staff-modal__close" onClick={() => setActiveInstForLicenses(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="staff-modal__content flex flex-col gap-4">
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-sm flex gap-3 mb-2">
                <ShieldAlert size={20} className="shrink-0 text-amber-500" />
                <p>
                  <strong>Note:</strong> Marking a course as <b>Inactive</b> or letting it <b>Expire</b> will immediately block all users in this institution from playing the course. However, their progress logs and enrollment history will remain intact for reporting.
                </p>
              </div>

              <div className="flex justify-between items-center px-2 py-2 border-b border-zinc-100">
                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">License Usage</h3>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                    <span className="text-xs font-bold text-zinc-600">{activeInstForLicenses.courses?.filter((c: any) => c.status !== 'inactive').length || 0} Active</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                    <span className="text-xs font-bold text-zinc-600">{activeInstForLicenses.courses?.filter((c: any) => c.status === 'inactive').length || 0} Inactive</span>
                  </div>
                </div>
              </div>

              <div className="course-selection-list">
                {!activeInstForLicenses.courses || activeInstForLicenses.courses.length === 0 ? (
                  <div className="text-center py-12">
                    <Info size={40} className="mx-auto text-zinc-300 mb-4" />
                    <p className="text-zinc-500 font-medium">No courses are currently assigned to this institution.</p>
                  </div>
                ) : (
                  activeInstForLicenses.courses.map((course: any) => (
                    <div key={course.course_id} className="flex items-center justify-between border border-zinc-200 p-4 rounded-xl bg-white shadow-sm hover:border-[#cbd5e1] transition-all">
                      <div>
                        <h4 className="font-bold text-zinc-800">{course.course_name}</h4>
                        <div className="flex items-center gap-4 mt-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status:</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${course.status === 'inactive' ? 'bg-rose-100 text-rose-700' : 'bg-teal-100 text-teal-700'}`}>
                              {course.status === 'inactive' ? 'INACTIVE' : 'ACTIVE'}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col gap-1 items-end">
                          <label className="text-xs font-bold text-zinc-500">Expires At (Optional)</label>
                          <input 
                            type="date" 
                            className="org-input !py-1 !px-2 !h-auto text-sm w-[140px]" 
                            value={course.expires_at ? new Date(course.expires_at).toISOString().split('T')[0] : ''}
                            onChange={(e) => handleUpdateLicenseExpiration(course.course_id, course.status || 'active', e.target.value ? new Date(e.target.value).toISOString() : null)}
                          />
                        </div>
                        
                        <div className="flex flex-col items-center gap-1">
                          <label className="text-xs font-bold text-zinc-500">Active</label>
                          <div
                            className={`toggle-switch ${(course.status !== 'inactive') ? 'active' : ''}`}
                            onClick={() => handleUpdateLicense(course.course_id, course.status || 'active', course.expires_at || null)}
                          >
                            <div className="toggle-switch-handle"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="staff-modal__footer">
              <button className="org-btn-ghost" onClick={() => setActiveInstForLicenses(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
