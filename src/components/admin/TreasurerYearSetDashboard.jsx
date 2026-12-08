
import React, { useEffect, useState } from "react";

import ContentLoading from "../../components/admin/ContentLoading.jsx";
import AdminStatCard from "../../components/admin/AdminStatCard.jsx";
import AdminTable from "../../components/admin/AdminTable.jsx";
import TreasurerYearSetDrawer from "../../components/admin/TreasurerYearSetDrawer.jsx";
// /import TreasurerYearSetDrawer from "./TreasurerYearSetDrawer.jsx";


import {
    Users,
    Banknote,
    Wallet,
    AlertCircle,
    Search,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Eye,
    GraduationCap,
} from "lucide-react";

import {
    getTreasurerYearSets,
} from "../../services/adminService.js";

const TreasurerYearSetDashboard = () => {
    // ========================================
    // STATE
    // ========================================

    const [yearSets, setYearSets] = useState([]);
    const [pagination, setPagination] = useState(null);
    

    const [overview, setOverview] = useState({
        totalYearSets: 0,
        totalDue: 0,
        totalPaid: 0,
        outstandingBalance: 0,
        totalObligations: 0,
    });

    const [loading, setLoading] = useState(true);
    const [yearSetsLoading, setYearSetsLoading] = useState(false);

    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [selectedYearSetId, setSelectedYearSetId] = useState(null);

    // ========================================
    // LOAD YEAR SETS
    // ========================================

    const loadYearSets = async (page = 1) => {
        try {
            setYearSetsLoading(true);
            setError("");

            const result = await getTreasurerYearSets({
                page,
                limit: 10,
                search,
            });

            setYearSets(result?.yearSets || []);
            setPagination(result?.pagination || null);

            setOverview(
                result?.overview || {
                    totalYearSets: 0,
                    totalDue: 0,
                    totalPaid: 0,
                    outstandingBalance: 0,
                    totalObligations: 0,
                }
            );

            setCurrentPage(result?.pagination?.page || page);

        } catch (error) {
            console.error("Treasurer Year Sets error:", error);

            setError(
                error.message || "Failed to load Year Sets."
            );
        } finally {
            setYearSetsLoading(false);
            setLoading(false);
        }
    };

    // ========================================
    // INITIAL LOAD / SEARCH
    // ========================================

    useEffect(() => {
        const timer = setTimeout(() => {
            loadYearSets(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // ========================================
    // FORMATTERS
    // ========================================

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const getLeaderName = (leader) => {
        if (!leader) return "No leader assigned";

        return [
            leader.firstName,
            leader.middleName,
            leader.lastName,
        ].filter(Boolean).join(" ");
    };

    // ========================================
    // VIEW YEAR SET DETAILS
    // ========================================

    const handleViewYearSet = (yearSet) => {
        setSelectedYearSetId(yearSet._id);
    };

    const handleCloseDrawer = () => {
        setSelectedYearSetId(null);
    };

    const refreshYearSets = async () => {
        await loadYearSets(currentPage);
    };

    // ========================================
    // TABLE COLUMNS
    // ========================================

    const yearSetColumns = [
        {
            key: "yearSet",
            label: "Year Set",
            render: (yearSet) => (
                <div>
                    <p className="font-medium text-(--primary)">
                        {yearSet.name || "Unnamed Year Set"}
                    </p>

                    <p className="mt-0.5 text-xs text-(--text-muted)">
                        {yearSet.year ||
                            yearSet.graduationYear ||
                            "—"}
                    </p>
                </div>
            ),
        },

        {
            key: "leader",
            label: "Year Set Leader",
            render: (yearSet) => (
                <div>
                    <p className="text-sm font-medium text-(--primary)">
                        {getLeaderName(yearSet.leader)}
                    </p>

                    <p className="mt-0.5 text-xs text-(--text-muted)">
                        {yearSet.leader?.email || "—"}
                    </p>
                </div>
            ),
        },

        {
            key: "obligations",
            label: "Obligations",
            render: (yearSet) => (
                <span className="text-sm text-(--primary)">
                    {yearSet.financialSummary?.totalObligations ?? 0}
                </span>
            ),
        },

        {
            key: "totalDue",
            label: "Total Due",
            render: (yearSet) => (
                <span className="font-medium text-(--primary)">
                    {formatCurrency(
                        yearSet.financialSummary?.totalDue
                    )}
                </span>
            ),
        },

        {
            key: "totalPaid",
            label: "Total Paid",
            render: (yearSet) => (
                <span className="font-semibold text-(--success)">
                    {formatCurrency(
                        yearSet.financialSummary?.totalPaid
                    )}
                </span>
            ),
        },

        {
            key: "outstanding",
            label: "Outstanding",
            render: (yearSet) => (
                <span className="font-semibold text-(--danger)">
                    {formatCurrency(
                        yearSet.financialSummary?.outstandingBalance
                    )}
                </span>
            ),
        },

        {
            key: "progress",
            label: "Payment Progress",
            render: (yearSet) => {
                const progress = Math.min(
                    100,
                    Math.max(
                        0,
                        Number(
                            yearSet.financialSummary?.paymentProgress || 0
                        )
                    )
                );

                return (
                    <div className="min-w-24">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-(--primary)">
                                {progress.toFixed(0)}%
                            </span>
                        </div>

                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-(--bg-soft)">
                            <div
                                className="h-full rounded-full bg-(--success) transition-all"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>
                );
            },
        },

        {
            key: "actions",
            label: "Action",
            render: (yearSet) => (
                <button
                    type="button"
                    onClick={() => handleViewYearSet(yearSet)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--primary) transition-colors hover:text-(--primary-dark)"
                >
                    <Eye size={15} />
                    View
                </button>
            ),
        },
    ];

    // ========================================
    // PAGINATION
    // ========================================

    const canGoPrevious =
        pagination && pagination.page > 1;

    const canGoNext =
        pagination &&
        pagination.page < pagination.totalPages;

    const handlePrevious = () => {
        if (!canGoPrevious || yearSetsLoading) return;

        loadYearSets(currentPage - 1);
    };

    const handleNext = () => {
        if (!canGoNext || yearSetsLoading) return;

        loadYearSets(currentPage + 1);
    };

    // ========================================
    // CLEAR SEARCH
    // ========================================

    const clearSearch = () => {
        setSearch("");
    };

    // ========================================
    // RENDER
    // ========================================

    return (
        <div className="space-y-5">

            {loading && <ContentLoading />}

            {/* OVERVIEW CARDS */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                <AdminStatCard
                    icon={GraduationCap}
                    iconBg="bg-(--primary-light)"
                    iconClass="text-(--primary)"
                    badge="Year Sets"
                    label="Total Year Sets"
                    value={overview.totalYearSets}
                    description="All registered Year Sets"
                />

                <AdminStatCard
                    icon={Banknote}
                    iconBg="bg-(--success-light)"
                    iconClass="text-(--success)"
                    badge="Collected"
                    label="Total Collected"
                    value={formatCurrency(overview.totalPaid)}
                     description="Total successful payments received for active collective Year Set obligations during the current NOSA year."
                />

                <AdminStatCard
                    icon={Wallet}
                    iconBg="bg-(--warning-light)"
                    iconClass="text-(--warning)"
                    badge="Outstanding"
                    label="Outstanding Balance"
                    value={formatCurrency(overview.outstandingBalance)}
                    description="Total unpaid balances across active Year Set obligations for the current and previous NOSA years."
                />

                <AdminStatCard
                    icon={Users}
                    iconBg="bg-(--primary-light)"
                    iconClass="text-(--primary)"
                    badge="Obligations"
                    label="Total Obligations"
                    value={overview.totalObligations}
                   description="Total active obligations assigned to Year Sets for the current and previous NOSA years."

                />

            </div>

            {/* YEAR SET DIRECTORY */}

            <div className="overflow-hidden rounded border border-(--border) bg-(--bg-white)">

                {/* TABLE HEADER */}

                <div className="border-b border-(--border) px-5 py-4">

                    <div className="flex flex-col gap-4">

                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                            <div>
                                <h2 className="text-sm font-semibold text-(--primary)">
                                    Year Set Financial Records
                                </h2>

                                <p className="mt-1 text-xs text-(--secondary)">
                                    Review collective obligations, payments and outstanding balances.
                                </p>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row">

                                <div className="relative w-full sm:w-72">
                                    <Search
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)"
                                    />

                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Search Year Sets..."
                                        className="h-9 w-full rounded border border-(--border) bg-(--bg-white) pl-9 pr-3 text-sm text-(--primary) outline-none focus:border-(--primary)"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => loadYearSets(currentPage)}
                                    disabled={yearSetsLoading}
                                    className="inline-flex h-9 items-center justify-center gap-2 rounded border border-(--border) bg-(--bg-white) px-3 text-xs font-medium text-(--primary) transition-colors hover:bg-(--bg-soft) disabled:opacity-60"
                                >
                                    <RefreshCw
                                        size={14}
                                        className={yearSetsLoading ? "animate-spin" : ""}
                                    />
                                    Refresh
                                </button>

                                {search && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        className="h-9 rounded border border-(--border) bg-(--bg-soft) px-3 text-xs font-medium text-(--secondary) transition-colors hover:text-(--primary)"
                                    >
                                        Clear
                                    </button>
                                )}

                            </div>
                        </div>

                    </div>
                </div>

                {/* ERROR */}

                {error && (
                    <div className="m-4 rounded border border-(--danger-light) bg-(--danger-light) p-4">

                        <div className="flex items-start gap-3">
                            <AlertCircle
                                size={20}
                                className="shrink-0 text-(--danger)"
                            />

                            <div className="flex-1">
                                <p className="text-sm font-medium text-(--danger)">
                                    Unable to load Year Sets
                                </p>

                                <p className="mt-1 text-xs text-(--danger)">
                                    {error}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => loadYearSets(1)}
                                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-(--primary)"
                                >
                                    Try again
                                    <RefreshCw size={13} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TABLE */}

                <AdminTable
                    columns={yearSetColumns}
                    data={yearSets}
                    loading={yearSetsLoading}
                    rowKey="_id"
                    emptyMessage={
                        search
                            ? "No Year Sets match your search."
                            : "No Year Sets found."
                    }
                />

                {/* PAGINATION */}

                {pagination && pagination.total > 0 && (
                    <div className="flex items-center justify-between border-t border-(--border) px-5 py-3">

                        <p className="text-xs text-(--primary)">
                            Page {pagination.page} of {pagination.totalPages}
                            <span className="mx-1">•</span>
                            {pagination.total} Year Sets
                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                disabled={!canGoPrevious || yearSetsLoading}
                                onClick={handlePrevious}
                                className="inline-flex h-8 w-8 items-center justify-center rounded border border-(--border) text-(--secondary) transition-colors hover:bg-(--bg-soft) hover:text-(--primary) disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <button
                                type="button"
                                disabled={!canGoNext || yearSetsLoading}
                                onClick={handleNext}
                                className="inline-flex h-8 w-8 items-center justify-center rounded border border-(--border) text-(--secondary) transition-colors hover:bg-(--bg-soft) hover:text-(--primary) disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={16} />
                            </button>

                        </div>
                    </div>
                )}

            </div>

            {/* YEAR SET DETAILS DRAWER */}

            <TreasurerYearSetDrawer
                open={!!selectedYearSetId}
                yearSetId={selectedYearSetId}
                onClose={handleCloseDrawer}
                onPaymentRecorded={refreshYearSets}
            />

        </div>
    );
};

export default TreasurerYearSetDashboard;
