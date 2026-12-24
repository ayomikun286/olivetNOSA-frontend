
import React, { useEffect, useState } from "react";

import ContentLoading from "../../components/admin/ContentLoading.jsx";
import AdminStatCard from "../../components/admin/AdminStatCard.jsx";
import AdminTable from "../../components/admin/AdminTable.jsx";
import TreasurerChapterDrawer from "../../components/admin/TreasurerChapterDrawer.jsx";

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
    Globe,
} from "lucide-react";

import {
    getTreasurerChapters,
} from "../../services/adminService.js";

const TreasurerChapterDashboard = () => {
    // ========================================
    // STATE
    // ========================================

    const [chapters, setChapters] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [overview, setOverview] = useState({
        totalChapters: 0,
        totalDue: 0,
        totalPaid: 0,
        outstandingBalance: 0,
        totalObligations: 0,
    });

    const [loading, setLoading] = useState(true);
    const [chaptersLoading, setChaptersLoading] = useState(false);

    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [selectedChapterId, setSelectedChapterId] = useState(null);

    // ========================================
    // LOAD CHAPTERS
    // ========================================

    const loadChapters = async (page = 1) => {
        try {
            setChaptersLoading(true);
            setError("");

            const result = await getTreasurerChapters({
                page,
                limit: 10,
                search,
            });

            setChapters(result?.chapters || []);
            setPagination(result?.pagination || null);

            setOverview(
                result?.overview || {
                    totalChapters: 0,
                    totalDue: 0,
                    totalPaid: 0,
                    outstandingBalance: 0,
                    totalObligations: 0,
                }
            );

            setCurrentPage(result?.pagination?.page || page);

        } catch (error) {
            console.error("Treasurer Chapters error:", error);

            setError(
                error.message || "Failed to load Chapters."
            );
        } finally {
            setChaptersLoading(false);
            setLoading(false);
        }
    };

    // ========================================
    // INITIAL LOAD / SEARCH
    // ========================================

    useEffect(() => {
        const timer = setTimeout(() => {
            loadChapters(1);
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
    // VIEW CHAPTER DETAILS
    // ========================================

    const handleViewChapter = (chapter) => {
        setSelectedChapterId(chapter._id);
    };

    const handleCloseDrawer = () => {
        setSelectedChapterId(null);
    };

    const refreshChapters = async () => {
        await loadChapters(currentPage);
    };

    // ========================================
    // TABLE COLUMNS
    // ========================================

    const chapterColumns = [
        {
            key: "chapter",
            label: "Chapter",
            render: (chapter) => (
                <div>
                    <p className="font-medium text-(--primary)">
                        {chapter.name || "Unnamed Chapter"}
                    </p>

                    <p className="mt-0.5 text-xs text-(--text-muted)">
                        {chapter.code || "—"}
                    </p>
                </div>
            ),
        },

        {
            key: "country",
            label: "Country",
            render: (chapter) => (
                <span className="text-sm text-(--primary)">
                    {chapter.country || "—"}
                </span>
            ),
        },

        {
            key: "leader",
            label: "Chapter Leader",
            render: (chapter) => (
                <div>
                    <p className="text-sm font-medium text-(--primary)">
                        {getLeaderName(chapter.leader)}
                    </p>

                    <p className="mt-0.5 text-xs text-(--text-muted)">
                        {chapter.leader?.email || "—"}
                    </p>
                </div>
            ),
        },

        {
            key: "obligations",
            label: "Obligations",
            render: (chapter) => (
                <span className="text-sm text-(--primary)">
                    {chapter.financialSummary?.totalObligations ?? 0}
                </span>
            ),
        },

        {
            key: "totalDue",
            label: "Total Due",
            render: (chapter) => (
                <span className="font-medium text-(--primary)">
                    {formatCurrency(
                        chapter.financialSummary?.totalDue
                    )}
                </span>
            ),
        },

        {
            key: "totalPaid",
            label: "Total Paid",
            render: (chapter) => (
                <span className="font-semibold text-(--success)">
                    {formatCurrency(
                        chapter.financialSummary?.totalPaid
                    )}
                </span>
            ),
        },

        {
            key: "outstanding",
            label: "Outstanding",
            render: (chapter) => (
                <span className="font-semibold text-(--danger)">
                    {formatCurrency(
                        chapter.financialSummary?.outstandingBalance
                    )}
                </span>
            ),
        },

        {
            key: "progress",
            label: "Payment Progress",
            render: (chapter) => {
                const progress = Math.min(
                    100,
                    Math.max(
                        0,
                        Number(
                            chapter.financialSummary?.paymentProgress || 0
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
            render: (chapter) => (
                <button
                    type="button"
                    onClick={() => handleViewChapter(chapter)}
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
        if (!canGoPrevious || chaptersLoading) return;

        loadChapters(currentPage - 1);
    };

    const handleNext = () => {
        if (!canGoNext || chaptersLoading) return;

        loadChapters(currentPage + 1);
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
                    icon={Globe}
                    iconBg="bg-(--primary-light)"
                    iconClass="text-(--primary)"
                    badge="Chapters"
                    label="Total Chapters"
                    value={overview.totalChapters}
                    description="All registered NOSA Chapters"
                />

                <AdminStatCard
                    icon={Banknote}
                    iconBg="bg-(--success-light)"
                    iconClass="text-(--success)"
                    badge="Collected"
                    label="Total Collected"
                    value={formatCurrency(overview.totalPaid)}
                    description="Total successful payments received for active Chapter obligations during the current NOSA year."
                />

                <AdminStatCard
                    icon={Wallet}
                    iconBg="bg-(--warning-light)"
                    iconClass="text-(--warning)"
                    badge="Outstanding"
                    label="Outstanding Balance"
                    value={formatCurrency(overview.outstandingBalance)}
                    description="Total unpaid balances across active Chapter obligations for the current and previous NOSA years."
                />

                <AdminStatCard
                    icon={Users}
                    iconBg="bg-(--primary-light)"
                    iconClass="text-(--primary)"
                    badge="Obligations"
                    label="Total Obligations"
                    value={overview.totalObligations}
                    description="Total active obligations assigned to Chapters for the current and previous NOSA years."
                />

            </div>

            {/* CHAPTER DIRECTORY */}

            <div className="overflow-hidden rounded border border-(--border) bg-(--bg-white)">

                {/* TABLE HEADER */}

                <div className="border-b border-(--border) px-5 py-4">

                    <div className="flex flex-col gap-4">

                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                            <div>
                                <h2 className="text-sm font-semibold text-(--primary)">
                                    Chapter Financial Records
                                </h2>

                                <p className="mt-1 text-xs text-(--secondary)">
                                    Review collective chapter obligations, payments and outstanding balances.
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
                                        placeholder="Search Chapters..."
                                        className="h-9 w-full rounded border border-(--border) bg-(--bg-white) pl-9 pr-3 text-sm text-(--primary) outline-none focus:border-(--primary)"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => loadChapters(currentPage)}
                                    disabled={chaptersLoading}
                                    className="inline-flex h-9 items-center justify-center gap-2 rounded border border-(--border) bg-(--bg-white) px-3 text-xs font-medium text-(--primary) transition-colors hover:bg-(--bg-soft) disabled:opacity-60"
                                >
                                    <RefreshCw
                                        size={14}
                                        className={chaptersLoading ? "animate-spin" : ""}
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
                                    Unable to load Chapters
                                </p>

                                <p className="mt-1 text-xs text-(--danger)">
                                    {error}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => loadChapters(1)}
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
                    columns={chapterColumns}
                    data={chapters}
                    loading={chaptersLoading}
                    rowKey="_id"
                    emptyMessage={
                        search
                            ? "No Chapters match your search."
                            : "No Chapters found."
                    }
                />

                {/* PAGINATION */}

                {pagination && pagination.total > 0 && (
                    <div className="flex items-center justify-between border-t border-(--border) px-5 py-3">

                        <p className="text-xs text-(--primary)">
                            Page {pagination.page} of {pagination.totalPages}
                            <span className="mx-1">•</span>
                            {pagination.total} Chapters
                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                disabled={!canGoPrevious || chaptersLoading}
                                onClick={handlePrevious}
                                className="inline-flex h-8 w-8 items-center justify-center rounded border border-(--border) text-(--secondary) transition-colors hover:bg-(--bg-soft) hover:text-(--primary) disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <button
                                type="button"
                                disabled={!canGoNext || chaptersLoading}
                                onClick={handleNext}
                                className="inline-flex h-8 w-8 items-center justify-center rounded border border-(--border) text-(--secondary) transition-colors hover:bg-(--bg-soft) hover:text-(--primary) disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={16} />
                            </button>

                        </div>
                    </div>
                )}

            </div>

            {/* CHAPTER DETAILS DRAWER */}

            <TreasurerChapterDrawer
                open={!!selectedChapterId}
                chapterId={selectedChapterId}
                onClose={handleCloseDrawer}
                onPaymentRecorded={refreshChapters}
            />

        </div>
    );
};

export default TreasurerChapterDashboard;
