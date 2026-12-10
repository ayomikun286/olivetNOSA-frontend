
import React, { useEffect, useState } from "react";

import ContentLoading from "../../components/admin/ContentLoading.jsx";
import AdminStatCard from "../../components/admin/AdminStatCard.jsx";
import AdminTable from "../../components/admin/AdminTable.jsx";
import Alert from "../../components/common/Alert.jsx";

import {
    Users,
    ShieldCheck,
    ShieldAlert,
    Search,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Eye,
    X,
    Mail,
    Phone,
    IdCard,
    CalendarDays,
    GraduationCap,
    Copy,
} from "lucide-react";

import {
    getInsuranceRecords,
    getInsuranceMemberDetails,
} from "../../services/adminService.js";


const InsuranceManagement = () => {

    // ========================================
    // STATE
    // ========================================

    const [records, setRecords] = useState([]);

    const [statistics, setStatistics] = useState({
        totalMembers: 0,
        submitted: 0,
        notSubmitted: 0,
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 20,
    });

    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [pageLoading, setPageLoading] = useState(true);
    const [recordsLoading, setRecordsLoading] = useState(false);

    const [error, setError] = useState("");

    const [alert, setAlert] = useState(null);

    // Selected member details
    const [selectedMember, setSelectedMember] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");


    // ========================================
    // LOAD INSURANCE RECORDS
    // ========================================

    const loadRecords = async (page = 1, searchValue = search) => {

        try {
            setError("");

            if (records.length === 0) {
                setPageLoading(true);
            } else {
                setRecordsLoading(true);
            }

            const result = await getInsuranceRecords({
                page,
                limit: 20,
                search: searchValue,
            });

            setRecords(result?.records || []);

            setStatistics(
                result?.statistics || {
                    totalMembers: 0,
                    submitted: 0,
                    notSubmitted: 0,
                }
            );

            setPagination(
                result?.pagination || {
                    currentPage: 1,
                    totalPages: 1,
                    totalRecords: 0,
                    limit: 20,
                }
            );

        } catch (err) {
            setError(err.message || "Unable to load insurance records.");

        } finally {
            setPageLoading(false);
            setRecordsLoading(false);
        }
    };


    // ========================================
    // INITIAL LOAD
    // ========================================

    useEffect(() => {
        loadRecords(1, "");
    }, []);


    // ========================================
    // SEARCH DEBOUNCE
    // ========================================

    useEffect(() => {

        const timeout = setTimeout(() => {
            setCurrentPage(1);
            loadRecords(1, search);
        }, 400);

        return () => clearTimeout(timeout);

    }, [search]);


    // ========================================
    // PAGINATION
    // ========================================

    const handlePageChange = (page) => {

        if (
            page < 1 ||
            page > pagination.totalPages ||
            page === currentPage
        ) {
            return;
        }

        setCurrentPage(page);
        loadRecords(page, search);
    };


    // ========================================
    // REFRESH
    // ========================================

    const handleRefresh = () => {
        loadRecords(currentPage, search);
    };


    // ========================================
    // VIEW MEMBER INSURANCE DETAILS
    // ========================================

    const handleViewDetails = async (member) => {

        setSelectedMember(null);
        setDetailsError("");
        setDetailsLoading(true);

        try {

            const result = await getInsuranceMemberDetails(member._id);

            setSelectedMember(result?.record || null);

        } catch (err) {

            setDetailsError(
                err.message || "Unable to load insurance details."
            );

        } finally {
            setDetailsLoading(false);
        }
    };


    // ========================================
    // CLOSE DETAILS MODAL
    // ========================================

    const closeDetails = () => {
        setSelectedMember(null);
        setDetailsError("");
    };


    // ========================================
    // COPY TO CLIPBOARD
    // ========================================

    const copyToClipboard = async (value) => {

        try {
            await navigator.clipboard.writeText(value);

            setAlert({
                type: "success",
                message: "Copied to clipboard.",
            });

        } catch {
            setAlert({
                type: "error",
                message: "Unable to copy to clipboard.",
            });
        }
    };


    // ========================================
    // TABLE COLUMNS
    // ========================================

    const columns = [
        {
            header: "Member",
            accessor: "firstName",
            render: (row) => (
                <div>
                    <p className="font-semibold text-(--primary)">
                        {[row.firstName, row.middleName, row.lastName]
                            .filter(Boolean)
                            .join(" ")}
                    </p>

                    <p className="text-xs text-(--text-muted)">
                        {row.email}
                    </p>
                </div>
            ),
        },

        {
            header: "Alumni ID",
            accessor: "alumniId",
            render: (row) => (
                <span className="font-medium text-(--primary)">
                    {row.alumniId || "—"}
                </span>
            ),
        },

        {
            header: "Phone",
            accessor: "phone",
            render: (row) => (
                <span className="text-sm text-(--secondary)">
                    {row.phone || "—"}
                </span>
            ),
        },

        {
            header: "Status",
            accessor: "status",
            render: (row) => (
                <span className="inline-flex items-center rounded-full bg-(--success)/10 px-3 py-1 text-xs font-medium text-(--success)">
                    Submitted
                </span>
            ),
        },

        {
            header: "Action",
            accessor: "_id",
            render: (row) => (
                <button
                    type="button"
                    onClick={() => handleViewDetails(row)}
                    className="inline-flex items-center gap-2 rounded-lg bg-(--primary) px-3 py-2 text-xs font-medium text-white transition hover:opacity-90"
                >
                    <Eye size={15} />
                    View
                </button>
            ),
        },
    ];


    // ========================================
    // LOADING
    // ========================================

    if (pageLoading) {
        return <ContentLoading />;
    }


    // ========================================
    // ERROR PAGE
    // ========================================

    if (error && records.length === 0) {
        return (
            <div className="p-4">
                <div className="rounded-xl border border-(--border) bg-(--bg-white) p-8 text-center">

                    <ShieldAlert
                        size={36}
                        className="mx-auto mb-3 text-(--danger)"
                    />

                    <h2 className="font-semibold text-(--primary)">
                        Unable to load insurance records
                    </h2>

                    <p className="mt-2 text-sm text-(--text-muted)">
                        {error}
                    </p>

                    <button
                        onClick={() => loadRecords(currentPage, search)}
                        className="mt-5 rounded-lg bg-(--primary) px-4 py-2 text-sm font-medium text-white"
                    >
                        Try again
                    </button>

                </div>
            </div>
        );
    }


    // ========================================
    // PAGE
    // ========================================

    return (
        <div className="space-y-6 p-4">

            {/* PAGE HEADER */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <h1 className="text-xl font-bold text-(--primary)">
                        Insurance Management
                    </h1>

                    <p className="mt-1 text-sm text-(--text-muted)">
                        Manage members' submitted insurance identity records.
                    </p>
                </div>

                <button
                    onClick={handleRefresh}
                    disabled={recordsLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-(--border) bg-(--bg-white) px-4 py-2 text-sm font-medium text-(--primary) transition hover:bg-(--bg-soft) disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={recordsLoading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>

            </div>


            {/* ALERT */}

            {alert && (
                <Alert
                    type={alert.type}
                    message={alert.message}
                    onClose={() => setAlert(null)}
                />
            )}


            {/* STATISTICS */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                <AdminStatCard
                    icon={Users}
                    iconBg="bg-(--primary-light)"
                    iconClass="text-(--primary)"
                    badge="Members"
                    label="Total Members"
                    value={statistics.totalMembers}
                    description="Active member accounts"
                />

                <AdminStatCard
                    icon={ShieldCheck}
                    iconBg="bg-(--success)/10"
                    iconClass="text-(--success)"
                    badge="Submitted"
                    label="Insurance Details Submitted"
                    value={statistics.submitted}
                    description="Members with saved insurance details"
                />

                <AdminStatCard
                    icon={ShieldAlert}
                    iconBg="bg-(--warning)/10"
                    iconClass="text-(--warning)"
                    badge="Pending"
                    label="Not Submitted"
                    value={statistics.notSubmitted}
                    description="Members yet to submit insurance details"
                />

            </div>


            {/* MEMBER RECORDS */}

            <div className="overflow-hidden rounded border border-(--border) bg-(--bg-white)">

                {/* TABLE HEADER */}

                <div className="flex flex-col justify-between gap-4 border-b border-(--border) p-4 sm:flex-row sm:items-center">

                    <div>
                        <h2 className="font-semibold text-(--primary)">
                            Insurance Records
                        </h2>

                        <p className="mt-1 text-xs text-(--text-muted)">
                            {pagination.totalRecords} submitted records
                        </p>
                    </div>


                    {/* SEARCH */}

                    <div className="relative w-full sm:max-w-sm">

                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, email or Alumni ID..."
                            className="w-full rounded-lg border border-(--border) bg-(--bg-white) py-2.5 pl-10 pr-4 text-sm text-(--primary) outline-none focus:border-(--primary)"
                        />

                    </div>

                </div>


                {/* TABLE */}

                <div className="relative">

                    {recordsLoading && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-(--bg-white)/70">
                            <RefreshCw
                                size={24}
                                className="animate-spin text-(--primary)"
                            />
                        </div>
                    )}

                    <AdminTable
                        columns={columns}
                        data={records}
                        loading={recordsLoading}
                        rowKey="_id"
                        emptyMessage="No insurance records found."
                    />

                </div>


                {/* PAGINATION */}

                <div className="flex flex-col justify-between gap-3 border-t border-(--border) p-4 sm:flex-row sm:items-center">

                    <p className="text-xs text-(--text-muted)">
                        Page {pagination.currentPage} of {pagination.totalPages || 1}
                        {" · "}
                        {pagination.totalRecords} records
                    </p>

                    <div className="flex items-center gap-2">

                        <button
                            type="button"
                            disabled={currentPage <= 1}
                            onClick={() => handlePageChange(currentPage - 1)}
                            className="rounded-lg border border-(--border) p-2 text-(--primary) transition hover:bg-(--bg-soft) disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={17} />
                        </button>

                        <span className="px-2 text-sm font-medium text-(--primary)">
                            {currentPage}
                        </span>

                        <button
                            type="button"
                            disabled={currentPage >= pagination.totalPages}
                            onClick={() => handlePageChange(currentPage + 1)}
                            className="rounded border border-(--border) p-2 text-(--primary) transition hover:bg-(--bg-soft) disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight size={17} />
                        </button>

                    </div>

                </div>

            </div>


            {/* INSURANCE DETAILS MODAL */}

            {(detailsLoading || selectedMember || detailsError) && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-(--bg-white) shadow-xl">

                        {/* MODAL HEADER */}

                        <div className="sticky top-0 flex items-center justify-between border-b border-(--border) bg-(--bg-white) p-5">

                            <div>
                                <h2 className="font-bold text-(--primary)">
                                    Insurance Details
                                </h2>

                                <p className="mt-1 text-xs text-(--text-muted)">
                                    Confidential member information
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeDetails}
                                className="rounded-lg p-2 text-(--secondary) transition hover:bg-(--bg-soft)"
                            >
                                <X size={20} />
                            </button>

                        </div>


                        {/* MODAL CONTENT */}

                        <div className="space-y-5 p-5">

                            {detailsLoading && (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <RefreshCw
                                        size={28}
                                        className="animate-spin text-(--primary)"
                                    />

                                    <p className="mt-3 text-sm text-(--text-muted)">
                                        Loading confidential details...
                                    </p>
                                </div>
                            )}


                            {!detailsLoading && detailsError && (
                                <div className="rounded-lg bg-(--danger)/10 p-4 text-sm text-(--danger)">
                                    {detailsError}
                                </div>
                            )}


                            {!detailsLoading && selectedMember && (
                                <>

                                    {/* MEMBER INFORMATION */}

                                    <div>
                                        <h3 className="mb-3 text-sm font-semibold text-(--primary)">
                                            Member Information
                                        </h3>

                                        <div className="grid gap-4 sm:grid-cols-2">

                                            <div className="flex items-start gap-3">
                                                <Users size={17} className="mt-0.5 text-(--text-muted)" />
                                                <div>
                                                    <p className="text-xs text-(--text-muted)">Full Name</p>
                                                    <p className="text-sm font-medium text-(--primary)">
                                                        {selectedMember.fullName}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <IdCard size={17} className="mt-0.5 text-(--text-muted)" />
                                                <div>
                                                    <p className="text-xs text-(--text-muted)">Alumni ID</p>
                                                    <p className="text-sm font-medium text-(--primary)">
                                                        {selectedMember.alumniId || "—"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <Mail size={17} className="mt-0.5 text-(--text-muted)" />
                                                <div>
                                                    <p className="text-xs text-(--text-muted)">Email</p>
                                                    <p className="break-all text-sm font-medium text-(--primary)">
                                                        {selectedMember.email || "—"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <Phone size={17} className="mt-0.5 text-(--text-muted)" />
                                                <div>
                                                    <p className="text-xs text-(--text-muted)">Phone</p>
                                                    <p className="text-sm font-medium text-(--primary)">
                                                        {selectedMember.phone || "—"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <GraduationCap size={17} className="mt-0.5 text-(--text-muted)" />
                                                <div>
                                                    <p className="text-xs text-(--text-muted)">Year Set</p>
                                                    <p className="text-sm font-medium text-(--primary)">
                                                        {selectedMember.yearSet?.name ||
                                                            selectedMember.yearSet?.year ||
                                                            "—"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <ShieldCheck size={17} className="mt-0.5 text-(--success)" />
                                                <div>
                                                    <p className="text-xs text-(--text-muted)">Account Status</p>
                                                    <p className="text-sm font-medium capitalize text-(--success)">
                                                        {selectedMember.status}
                                                    </p>
                                                </div>
                                            </div>

                                        </div>
                                    </div>


                                    <div className="border-t border-(--border)" />


                                    {/* CONFIDENTIAL INSURANCE INFORMATION */}

                                    <div>

                                        <div className="mb-3">
                                            <h3 className="text-sm font-semibold text-(--primary)">
                                                Confidential Insurance Information
                                            </h3>

                                            <p className="mt-1 text-xs text-(--text-muted)">
                                                Access restricted to Treasurer and Super Admin.
                                            </p>
                                        </div>


                                        <div className="space-y-3">

                                            {/* NIN */}

                                            <div className="rounded-xl border border-(--border) bg-(--bg-soft) p-4">

                                                <div className="flex items-center justify-between gap-3">

                                                    <div>
                                                        <p className="text-xs text-(--text-muted)">
                                                            National Identification Number
                                                        </p>

                                                        <p className="mt-1 font-semibold tracking-wider text-(--primary)">
                                                            {selectedMember.insuranceDetails?.nin || "—"}
                                                        </p>
                                                    </div>

                                                    {selectedMember.insuranceDetails?.nin && (
                                                        <button
                                                            type="button"
                                                            onClick={() => copyToClipboard(
                                                                selectedMember.insuranceDetails.nin
                                                            )}
                                                            className="rounded-lg p-2 text-(--primary) hover:bg-(--bg-white)"
                                                            title="Copy NIN"
                                                        >
                                                            <Copy size={17} />
                                                        </button>
                                                    )}

                                                </div>

                                            </div>


                                            {/* DOB */}

                                            <div className="rounded-xl border border-(--border) bg-(--bg-soft) p-4">

                                                <div className="flex items-center justify-between gap-3">

                                                    <div>
                                                        <p className="text-xs text-(--text-muted)">
                                                            Date of Birth
                                                        </p>

                                                        <p className="mt-1 font-semibold text-(--primary)">
                                                            {selectedMember.insuranceDetails?.dob
                                                                ? new Date(
                                                                    selectedMember.insuranceDetails.dob
                                                                ).toLocaleDateString("en-GB", {
                                                                    day: "2-digit",
                                                                    month: "long",
                                                                    year: "numeric",
                                                                })
                                                                : "—"}
                                                        </p>
                                                    </div>

                                                    {selectedMember.insuranceDetails?.dob && (
                                                        <button
                                                            type="button"
                                                            onClick={() => copyToClipboard(
                                                                selectedMember.insuranceDetails.dob
                                                            )}
                                                            className="rounded-lg p-2 text-(--primary) hover:bg-(--bg-white)"
                                                            title="Copy date of birth"
                                                        >
                                                            <Copy size={17} />
                                                        </button>
                                                    )}

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                </>
                            )}

                        </div>


                        {/* MODAL FOOTER */}

                        <div className="flex justify-end border-t border-(--border) p-4">

                            <button
                                type="button"
                                onClick={closeDetails}
                                className="rounded-lg bg-(--primary) px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
};

export default InsuranceManagement;
