
import React, { useEffect, useState } from "react";

import {
    X,
    Users,
    Mail,
    CalendarDays,
    Wallet,
    AlertCircle,
    ReceiptText,
    Banknote,
    Save,
} from "lucide-react";

import Alert from "../../components/common/Alert.jsx";

import {
    getTreasurerChapterDetails,
    recordTreasurerChapterOfflinePayment,
} from "../../services/adminService.js";

// ========================================
// LOCAL DATE HELPER
// ========================================

const getLocalDate = () => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const TreasurerChapterDrawer = ({
    open,
    chapterId,
    onClose,
    onPaymentRecorded,
}) => {
    // ========================================
    // STATE
    // ========================================

    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState("");

    const [paymentAmount, setPaymentAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("cash");
    const [paymentDate, setPaymentDate] = useState(getLocalDate());

    const [paymentReference, setPaymentReference] = useState("");
    const [paymentNotes, setPaymentNotes] = useState("");

    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");

    const [alert, setAlert] = useState(null);

    // ========================================
    // DATA
    // ========================================

    const chapter = details?.chapter;
    const summary = details?.financialSummary || {};
    const assignments = details?.assignments || [];
    const payments = details?.payments || [];

    const today = getLocalDate();

    // ========================================
    // LOAD CHAPTER DETAILS
    // ========================================

    const loadDetails = async () => {
        if (!chapterId) return;

        try {
            setLoading(true);
            setError("");

            const result = await getTreasurerChapterDetails(chapterId);

            setDetails(result);
        } catch (error) {
            console.error("Chapter details error:", error);

            setError(
                error.message || "Unable to load Chapter details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open && chapterId) {
            setDetails(null);
            setAlert(null);
            setShowPaymentForm(false);
            setSelectedAssignment("");
            loadDetails();
        }
    }, [open, chapterId]);

    // ========================================
    // PAYMENT FORM
    // ========================================

    const openPaymentForm = (assignment) => {
        const isInactive = assignment.obligation?.isActive === false;

        if (isInactive) {
            setAlert({
                type: "error",
                title: "Inactive Obligation",
                message:
                    "Payments cannot be recorded against inactive obligations.",
            });

            return;
        }

        const outstanding = Math.max(
            0,
            Number(assignment.amountDue || 0) -
            Number(assignment.amountPaid || 0)
        );

        if (outstanding <= 0) return;

        setSelectedAssignment(assignment._id);
        setPaymentAmount(String(outstanding));
        setPaymentMethod("cash");
        setPaymentDate(getLocalDate());
        setPaymentReference("");
        setPaymentNotes("");
        setPaymentError("");
        setShowPaymentForm(true);
    };

    const closePaymentForm = () => {
        if (paymentLoading) return;

        setShowPaymentForm(false);
        setPaymentError("");
    };

    // ========================================
    // RECORD CHAPTER OFFLINE PAYMENT
    // ========================================

    const handleRecordPayment = async (event) => {
        event.preventDefault();

        try {
            setPaymentError("");

            if (!chapterId) {
                throw new Error("Chapter information is unavailable.");
            }

            if (!selectedAssignment) {
                throw new Error("Please select an obligation.");
            }

            const assignment = assignments.find(
                (item) => item._id === selectedAssignment
            );

            if (!assignment) {
                throw new Error("Selected obligation was not found.");
            }

            if (assignment.obligation?.isActive === false) {
                throw new Error(
                    "This obligation is inactive. New payments cannot be recorded."
                );
            }

            const outstanding = Math.max(
                0,
                Number(assignment.amountDue || 0) -
                Number(assignment.amountPaid || 0)
            );

            const amount = Number(paymentAmount);

            if (!Number.isFinite(amount) || amount <= 0) {
                throw new Error("Enter a valid payment amount.");
            }

            if (amount > outstanding) {
                throw new Error(
                    "Payment cannot exceed the outstanding balance."
                );
            }

            if (!paymentDate || paymentDate > today) {
                throw new Error("Please enter a valid payment date.");
            }

            setPaymentLoading(true);

            await recordTreasurerChapterOfflinePayment(
                chapterId,
                {
                    assignmentId: selectedAssignment,
                    amount,
                    paymentMethod,
                    paidAt: paymentDate,
                    reference: paymentReference.trim(),
                    notes: paymentNotes.trim(),
                }
            );

            setShowPaymentForm(false);
            setSelectedAssignment("");
            setPaymentAmount("");
            setPaymentReference("");
            setPaymentNotes("");

            setAlert({
                type: "success",
                title: "Payment Recorded",
                message: "Chapter offline payment recorded successfully.",
            });

            await loadDetails();

            if (onPaymentRecorded) {
                await onPaymentRecorded();
            }
        } catch (error) {
            console.error("Chapter offline payment error:", error);

            setPaymentError(
                error.message || "Unable to record payment."
            );

            setAlert({
                type: "error",
                title: "Payment Failed",
                message: error.message || "Unable to record payment.",
            });
        } finally {
            setPaymentLoading(false);
        }
    };

    // ========================================
    // FORMATTERS
    // ========================================

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));

    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "—";

        return parsedDate.toLocaleDateString("en-NG", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const getStatusStyle = (status) => {
        const styles = {
            paid: "bg-(--success-light) text-(--success)",
            partial: "bg-(--warning-light) text-(--warning)",
            pending: "bg-(--bg-soft) text-(--secondary)",
            overdue: "bg-(--danger-light) text-(--danger)",
            inactive: "bg-(--danger-light) text-(--danger)",
            successful: "bg-(--success-light) text-(--success)",
            failed: "bg-(--danger-light) text-(--danger)",
            cancelled: "bg-(--bg-soft) text-(--secondary)",
            refunded: "bg-(--warning-light) text-(--warning)",
        };

        return styles[status] || "bg-(--bg-soft) text-(--secondary)";
    };

    const getObligationName = (assignment) => {
        const obligation = assignment.obligation;

        return (
            obligation?.title ||
            obligation?.name ||
            obligation?.description ||
            "Financial Obligation"
        );
    };

    // ========================================
    // PAYMENT DETAILS HELPERS
    // ========================================

    const getPaymentObligations = (payment) => {
        const names = [];

        const directObligation =
            payment.obligationAssignment?.obligation;

        if (directObligation) {
            names.push(
                directObligation.title ||
                directObligation.name ||
                directObligation.description
            );
        }

        payment.allocations?.forEach((allocation) => {
            const obligation =
                allocation.obligationAssignment?.obligation;

            if (obligation) {
                names.push(
                    obligation.title ||
                    obligation.name ||
                    obligation.description
                );
            }
        });

        return [...new Set(names.filter(Boolean))];
    };

    const getPaymentName = (payment) => {
        const names = getPaymentObligations(payment);

        return names.length
            ? names.join(", ")
            : "Chapter Payment";
    };

    const getPaymentYear = (payment) => {
        const years = [];

        const directYear =
            payment.obligationAssignment?.obligation?.year;

        if (directYear) {
            years.push(directYear);
        }

        payment.allocations?.forEach((allocation) => {
            const year =
                allocation.obligationAssignment?.obligation?.year;

            if (year) {
                years.push(year);
            }
        });

        return [...new Set(years)].join(", ") || "—";
    };

    const getLeaderName = (leader) => {
        if (!leader) return "No leader assigned";

        return [
            leader.firstName,
            leader.middleName,
            leader.lastName,
        ].filter(Boolean).join(" ") || "Assigned leader";
    };

    // ========================================
    // SELECTED ASSIGNMENT
    // ========================================

    const selectedAssignmentDetails = assignments.find(
        (item) => item._id === selectedAssignment
    );

    const selectedOutstanding = selectedAssignmentDetails
        ? Math.max(
            0,
            Number(selectedAssignmentDetails.amountDue || 0) -
            Number(selectedAssignmentDetails.amountPaid || 0)
        )
        : 0;

    if (!open) return null;

    // ========================================
    // RENDER
    // ========================================

    return (
        <>
            {alert && (
                <div className="fixed right-5 top-5 z-[100] w-full max-w-sm">
                    <Alert
                        type={alert.type}
                        title={alert.title}
                        message={alert.message}
                        onClose={() => setAlert(null)}
                    />
                </div>
            )}

            {/* DRAWER OVERLAY */}

            <div
                onClick={onClose}
                className="fixed inset-0 z-40 bg-black/40"
            />

            {/* CHAPTER DRAWER */}

            <aside className="fixed right-0 top-0 z-50 flex h-full w-full max-w-2xl flex-col bg-(--bg-white) shadow-xl">

                {/* HEADER */}

                <div className="flex items-center justify-between border-b border-(--border) px-5 py-4">
                    <div>
                        <h2 className="text-base font-semibold text-(--primary)">
                            Chapter Financial Details
                        </h2>

                        <p className="mt-1 text-xs text-(--secondary)">
                            Review chapter obligations and payment records.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded border border-(--border) text-(--secondary) hover:bg-(--bg-soft) hover:text-(--primary)"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* CONTENT */}

                <div className="flex-1 overflow-y-auto p-5">

                    {loading ? (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                            <div className="h-8 w-8 animate-spin rounded-full border-2 border-(--border) border-t-(--primary)" />

                            <p className="text-sm text-(--secondary)">
                                Loading Chapter details...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="rounded border border-(--danger-light) bg-(--danger-light) p-5 text-center">
                            <AlertCircle
                                size={24}
                                className="mx-auto text-(--danger)"
                            />

                            <p className="mt-3 text-sm text-(--danger)">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={loadDetails}
                                className="mt-4 text-xs font-semibold text-(--primary)"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : !chapter ? (
                        <div className="py-16 text-center">
                            <Users
                                size={30}
                                className="mx-auto text-(--text-muted)"
                            />

                            <p className="mt-3 text-sm text-(--secondary)">
                                Chapter information is unavailable.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">

                            {/* CHAPTER PROFILE */}

                            <section className="rounded border border-(--border) p-4">

                                <div className="flex items-start gap-3">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-(--primary-light) text-(--primary)">
                                        <Users size={23} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-semibold text-(--primary)">
                                            {chapter.name || "Chapter"}
                                        </h3>

                                        <p className="mt-1 text-xs text-(--secondary)">
                                            {chapter.code || "Chapter Financial Account"}
                                        </p>

                                        <div className="mt-2 flex flex-wrap gap-2">
                                            <span className="rounded bg-(--bg-soft) px-2 py-1 text-xs capitalize text-(--secondary)">
                                                {chapter.isActive ? "Active" : "Inactive"}
                                            </span>

                                            <span className="rounded bg-(--primary-light) px-2 py-1 text-xs text-(--primary)">
                                                Collective Account
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-(--border) pt-4 sm:grid-cols-2">

                                    <div className="flex items-center gap-2 text-xs text-(--secondary)">
                                        <Users size={15} className="shrink-0" />
                                        <span>
                                            Leader: {getLeaderName(chapter.leader)}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-(--secondary)">
                                        <Mail size={15} className="shrink-0" />
                                        <span className="break-all">
                                            {chapter.leader?.email || "No leader email"}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-(--secondary)">
                                        <CalendarDays size={15} />
                                        Chapter ID: {chapter._id}
                                    </div>

                                    {chapter.country && (
                                        <div className="flex items-center gap-2 text-xs text-(--secondary)">
                                            <Users size={15} />
                                            Country: {chapter.country}
                                        </div>
                                    )}

                                </div>
                            </section>

                            {/* FINANCIAL SUMMARY */}

                            <section>
                                <h3 className="mb-3 text-sm font-semibold text-(--primary)">
                                    Financial Summary
                                </h3>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                                    <div className="rounded border border-(--border) p-3">
                                        <p className="text-xs text-(--secondary)">
                                            Total Due
                                        </p>

                                        <p className="mt-2 text-base font-semibold text-(--primary)">
                                            {formatCurrency(summary.totalDue)}
                                        </p>
                                    </div>

                                    <div className="rounded border border-(--border) p-3">
                                        <p className="text-xs text-(--secondary)">
                                            Total Paid
                                        </p>

                                        <p className="mt-2 text-base font-semibold text-(--success)">
                                            {formatCurrency(summary.totalPaid)}
                                        </p>
                                    </div>

                                    <div className="rounded border border-(--border) p-3">
                                        <p className="text-xs text-(--secondary)">
                                            Outstanding
                                        </p>

                                        <p className="mt-2 text-base font-semibold text-(--danger)">
                                            {formatCurrency(summary.outstandingBalance)}
                                        </p>
                                    </div>

                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {[
                                        ["Assignments", summary.totalAssignments],
                                        ["Paid", summary.paidAssignments],
                                        ["Partial", summary.partialAssignments],
                                        ["Pending", summary.pendingAssignments],
                                        ["Overdue", summary.overdueAssignments],
                                        ["Inactive", summary.inactiveAssignments],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="rounded border border-(--border) p-3"
                                        >
                                            <p className="text-xs text-(--secondary)">
                                                {label}
                                            </p>

                                            <p className="mt-1 text-base font-semibold text-(--primary)">
                                                {value ?? 0}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* ASSIGNED OBLIGATIONS */}

                            <section>
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-(--primary)">
                                        Assigned Obligations
                                    </h3>

                                    <span className="text-xs text-(--secondary)">
                                        {assignments.length} records
                                    </span>
                                </div>

                                {assignments.length === 0 ? (
                                    <div className="rounded border border-(--border) p-6 text-center">
                                        <Wallet
                                            size={24}
                                            className="mx-auto text-(--text-muted)"
                                        />

                                        <p className="mt-2 text-xs text-(--secondary)">
                                            No financial obligations assigned to this Chapter.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {assignments.map((assignment) => {
                                            const outstanding = Math.max(
                                                0,
                                                Number(assignment.amountDue || 0) -
                                                Number(assignment.amountPaid || 0)
                                            );

                                            const isInactive =
                                                assignment.obligation?.isActive === false;

                                            return (
                                                <div
                                                    key={assignment._id}
                                                    className="rounded border border-(--border) p-4"
                                                >
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <div>
                                                            <p className="text-sm font-medium text-(--primary)">
                                                                {getObligationName(assignment)}
                                                            </p>

                                                            <p className="mt-1 text-xs text-(--secondary)">
                                                                Obligation Year: {assignment.obligation?.year || "—"}
                                                            </p>

                                                            <p className="mt-1 text-xs text-(--secondary)">
                                                                Due: {formatDate(
                                                                    assignment.obligation?.dueDate || assignment.dueDate
                                                                )}
                                                            </p>
                                                        </div>

                                                        <span
                                                            className={`rounded px-2 py-1 text-xs capitalize ${getStatusStyle(
                                                                isInactive ? "inactive" : assignment.status
                                                            )}`}
                                                        >
                                                            {isInactive
                                                                ? "Inactive"
                                                                : assignment.status || "Unknown"}
                                                        </span>
                                                    </div>

                                                    <div className="mt-4 grid grid-cols-3 gap-2">
                                                        <div>
                                                            <p className="text-[11px] text-(--secondary)">
                                                                Amount Due
                                                            </p>

                                                            <p className="mt-1 text-xs font-semibold text-(--primary)">
                                                                {formatCurrency(assignment.amountDue)}
                                                            </p>
                                                        </div>

                                                        <div>
                                                            <p className="text-[11px] text-(--secondary)">
                                                                Amount Paid
                                                            </p>

                                                            <p className="mt-1 text-xs font-semibold text-(--success)">
                                                                {formatCurrency(assignment.amountPaid)}
                                                            </p>
                                                        </div>

                                                        <div>
                                                            <p className="text-[11px] text-(--secondary)">
                                                                Balance
                                                            </p>

                                                            <p className="mt-1 text-xs font-semibold text-(--danger)">
                                                                {formatCurrency(outstanding)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {isInactive ? (
                                                        <p className="mt-4 text-xs text-(--danger)">
                                                            This obligation is inactive. New payments cannot be recorded.
                                                        </p>
                                                    ) : outstanding > 0 ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => openPaymentForm(assignment)}
                                                            className="mt-4 inline-flex h-9 items-center gap-2 rounded bg-(--primary) px-3 text-xs font-medium text-white transition-colors hover:bg-(--primary-dark)"
                                                        >
                                                            <Banknote size={15} />
                                                            Record Offline Payment
                                                        </button>
                                                    ) : null}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>

                            {/* PAYMENT HISTORY */}

                            <section>
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-(--primary)">
                                        Payment History
                                    </h3>

                                    <span className="text-xs text-(--secondary)">
                                        {payments.length} records
                                    </span>
                                </div>

                                {payments.length === 0 ? (
                                    <div className="rounded border border-(--border) p-6 text-center">
                                        <ReceiptText
                                            size={24}
                                            className="mx-auto text-(--text-muted)"
                                        />

                                        <p className="mt-2 text-xs text-(--secondary)">
                                            No payment history available.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded border border-(--border)">
                                        <table className="min-w-[750px] w-full text-left text-xs">
                                            <thead className="bg-(--bg-soft) text-(--secondary)">
                                                <tr>
                                                    <th className="px-3 py-3 font-medium">
                                                        Payment
                                                    </th>

                                                    <th className="px-3 py-3 font-medium whitespace-nowrap">
                                                        Obligation Year
                                                    </th>

                                                    <th className="px-3 py-3 font-medium">
                                                        Payer
                                                    </th>

                                                    <th className="px-3 py-3 font-medium">
                                                        Method
                                                    </th>

                                                    <th className="px-3 py-3 font-medium">
                                                        Date
                                                    </th>

                                                    <th className="px-3 py-3 font-medium">
                                                        Amount
                                                    </th>

                                                    <th className="px-3 py-3 font-medium">
                                                        Status
                                                    </th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-(--border)">
                                                {payments.map((payment) => (
                                                    <tr key={payment._id}>
                                                        <td className="px-3 py-3 text-(--primary)">
                                                            {getPaymentName(payment)}
                                                        </td>

                                                        <td className="px-3 py-3 whitespace-nowrap text-(--secondary)">
                                                            {getPaymentYear(payment)}
                                                        </td>

                                                        <td className="px-3 py-3 text-(--secondary)">
                                                            {payment.user
                                                                ? getLeaderName(payment.user)
                                                                : "Chapter"}
                                                        </td>

                                                        <td className="px-3 py-3 capitalize text-(--secondary)">
                                                            {(payment.paymentMethod || payment.gateway || "—").replace(/_/g, " ")}
                                                        </td>

                                                        <td className="px-3 py-3 whitespace-nowrap text-(--secondary)">
                                                            {formatDate(payment.paidAt || payment.createdAt)}
                                                        </td>

                                                        <td className="px-3 py-3 whitespace-nowrap font-semibold text-(--primary)">
                                                            {formatCurrency(payment.amount)}
                                                        </td>

                                                        <td className="px-3 py-3">
                                                            <span
                                                                className={`rounded px-2 py-1 capitalize ${getStatusStyle(payment.status)}`}
                                                            >
                                                                {payment.status || "Unknown"}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                <p className="mt-2 text-[11px] text-(--secondary)">
                                    Portal payments are displayed for review only. Offline payments can be recorded by the Treasurer.
                                </p>
                            </section>

                        </div>
                    )}
                </div>

                {/* DRAWER FOOTER */}

                <div className="border-t border-(--border) px-5 py-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 w-full rounded border border-(--border) bg-(--bg-white) text-sm font-medium text-(--primary) hover:bg-(--bg-soft)"
                    >
                        Close
                    </button>
                </div>
            </aside>

            {/* OFFLINE PAYMENT MODAL */}

            {showPaymentForm && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
                    onClick={closePaymentForm}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-(--border) bg-(--bg-white) p-5 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-semibold text-(--primary)">
                                    Record Chapter Payment
                                </h3>

                                <p className="mt-1 text-xs text-(--secondary)">
                                    Record a cash or bank transfer payment.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closePaymentForm}
                                disabled={paymentLoading}
                                className="flex h-9 w-9 items-center justify-center rounded border border-(--border) text-(--secondary) hover:bg-(--bg-soft) disabled:opacity-50"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        {selectedAssignmentDetails && (
                            <div className="mb-4 rounded border border-(--border) bg-(--bg-soft) p-3">
                                <p className="text-xs text-(--secondary)">
                                    Selected Obligation
                                </p>

                                <p className="mt-1 text-sm font-medium text-(--primary)">
                                    {getObligationName(selectedAssignmentDetails)}
                                </p>

                                <p className="mt-1 text-xs text-(--secondary)">
                                    Obligation Year: {selectedAssignmentDetails.obligation?.year || "—"}
                                </p>

                                <div className="mt-3 flex items-center justify-between">
                                    <span className="text-xs text-(--secondary)">
                                        Outstanding Balance
                                    </span>

                                    <span className="text-sm font-semibold text-(--danger)">
                                        {formatCurrency(selectedOutstanding)}
                                    </span>
                                </div>
                            </div>
                        )}

                        {paymentError && (
                            <div className="mb-4 rounded border border-(--danger-light) bg-(--danger-light) p-3 text-xs text-(--danger)">
                                {paymentError}
                            </div>
                        )}

                        <form
                            onSubmit={handleRecordPayment}
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-(--primary)">
                                    Amount Received (₦) *
                                </label>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    max={selectedOutstanding}
                                    required
                                    value={paymentAmount}
                                    onChange={(event) => setPaymentAmount(event.target.value)}
                                    placeholder="Enter amount received"
                                    className="h-10 w-full rounded border border-(--border) bg-(--bg-white) px-3 text-sm text-(--primary) outline-none focus:border-(--primary)"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-(--primary)">
                                    Payment Method *
                                </label>

                                <select
                                    value={paymentMethod}
                                    onChange={(event) => setPaymentMethod(event.target.value)}
                                    required
                                    className="h-10 w-full rounded border border-(--border) bg-(--bg-white) px-3 text-sm text-(--primary) outline-none focus:border-(--primary)"
                                >
                                    <option value="cash">Cash</option>
                                    <option value="bank_transfer">Bank Transfer</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-(--primary)">
                                    Payment Date *
                                </label>

                                <input
                                    type="date"
                                    value={paymentDate}
                                    onChange={(event) => setPaymentDate(event.target.value)}
                                    required
                                    max={today}
                                    className="h-10 w-full rounded border border-(--border) bg-(--bg-white) px-3 text-sm text-(--primary) outline-none focus:border-(--primary)"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-(--primary)">
                                    Transaction Reference
                                </label>

                                <input
                                    type="text"
                                    value={paymentReference}
                                    onChange={(event) => setPaymentReference(event.target.value)}
                                    placeholder="Optional bank transfer reference"
                                    className="h-10 w-full rounded border border-(--border) bg-(--bg-white) px-3 text-sm text-(--primary) outline-none focus:border-(--primary)"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-(--primary)">
                                    Notes
                                </label>

                                <textarea
                                    rows={3}
                                    value={paymentNotes}
                                    onChange={(event) => setPaymentNotes(event.target.value)}
                                    placeholder="Additional payment information..."
                                    className="w-full resize-none rounded border border-(--border) bg-(--bg-white) p-3 text-sm text-(--primary) outline-none focus:border-(--primary)"
                                />
                            </div>

                            <div className="flex flex-wrap justify-end gap-2 border-t border-(--border) pt-4">
                                <button
                                    type="button"
                                    disabled={paymentLoading}
                                    onClick={closePaymentForm}
                                    className="h-10 rounded border border-(--border) px-4 text-xs font-medium text-(--secondary) hover:bg-(--bg-soft) disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        paymentLoading ||
                                        !selectedAssignmentDetails ||
                                        selectedAssignmentDetails.obligation?.isActive === false
                                    }
                                    className="inline-flex h-10 items-center gap-2 rounded bg-(--primary) px-4 text-xs font-semibold text-white hover:bg-(--primary-dark) disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {paymentLoading ? (
                                        <>
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Recording...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={15} />
                                            Save Payment
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default TreasurerChapterDrawer;
