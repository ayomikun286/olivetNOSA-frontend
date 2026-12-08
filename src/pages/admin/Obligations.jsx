import React, { useEffect, useMemo, useState } from "react";

import {
  WalletCards,
  CircleDollarSign,
  Users,
  Layers3,
  Plus,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Pencil,
  Power,
  Loader2,
  CalendarDays,
  Trash2,
} from "lucide-react";

import AdminStatCard from "../../components/admin/AdminStatCard.jsx";
import AdminTable from "../../components/admin/AdminTable.jsx";
import Alert from "../../components/common/Alert.jsx";

import {
  getObligations,
  createObligation,
  updateObligation,
  toggleObligationStatus,
  deleteInactiveObligation,
} from "../../services/adminService.js";


const Obligations = () => {
  // ========================================
  // DATA
  // ========================================

  const getCurrentNosaYear = () => {
    const now = new Date();

    const year = now.getFullYear();
    const month = now.getMonth(); // January = 0, November = 10

    return month >= 10 ? year + 1 : year;
  };


  const [obligations, setObligations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
const [obligationToDelete, setObligationToDelete] = useState(null);
const [deleting, setDeleting] = useState(false);
  // ========================================
  // FILTERS
  // ========================================

  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  // ========================================
  // MODALS
  // ========================================

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedObligation, setSelectedObligation] = useState(null);

  // ========================================
  // ALERT
  // ========================================

  const [alert, setAlert] = useState(null);

  // ========================================
  // FORM
  // ========================================



  const emptyForm = {
    name: "",
    description: "",
    category: "individual",
    amount: "",
    year: getCurrentNosaYear(),
    dueDate: "",
    isOptional: false,
    paymentPlans: [
      {
        frequency: "annual",
        amount: "",
        isActive: true,
      },
    ],
  };

  const [form, setForm] = useState(emptyForm);

  // ========================================
  // LOAD OBLIGATIONS
  // ========================================

  const loadObligations = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getObligations();

      setObligations(
        Array.isArray(result?.obligations)
          ? result.obligations
          : []
      );
    } catch (error) {
      console.error("Load obligations error:", error);

      setError(
        error.message || "Unable to load obligations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadObligations();
  }, []);

  // ========================================
  // ALERT HELPER
  // ========================================

  const showAlert = (type, message) => {
    setAlert({
      type,
      message,
    });
  };

  // ========================================
  // STATISTICS
  // ========================================

  const stats = useMemo(() => {
    const total = obligations.length;

    const active = obligations.filter(
      (item) => item.isActive === true
    ).length;

    // Mandatory individual obligations only
    const individual = obligations.filter(
      (item) =>
        item.isActive === true &&
        item.isOptional !== true &&
        item.category === "individual"
    ).length;

    // Mandatory group obligations only
    const group = obligations.filter(
      (item) =>
        item.isActive === true &&
        item.isOptional !== true &&
        (item.category === "yearSet" ||
          item.category === "chapter")
    ).length;

    // Optional obligations are counted separately
    const optional = obligations.filter(
      (item) =>
        item.isActive === true &&
        item.isOptional === true
    ).length;

    return {
      total,
      active,
      individual,
      group,
      optional,
    };
  }, [obligations]);

  // ========================================
  // CURRENT YEAR OBLIGATION BREAKDOWN
  // ========================================


  const currentYear = getCurrentNosaYear();

  const obligationBreakdown = useMemo(() => {
    const currentYearActive = obligations.filter(
      (item) =>
        item.isActive === true &&
        Number(item.year) === currentYear
    );

    // ========================================
    // MANDATORY
    // ========================================

    const mandatory = currentYearActive.filter(
      (item) => item.isOptional !== true
    );

    // ========================================
    // OPTIONAL
    // ========================================

    const optional = currentYearActive.filter(
      (item) => item.isOptional === true
    );

    return {
      mandatory: {
        individual: mandatory.filter(
          (item) => item.category === "individual"
        ),

        yearSet: mandatory.filter(
          (item) => item.category === "yearSet"
        ),

        chapter: mandatory.filter(
          (item) => item.category === "chapter"
        ),

        total: mandatory.length,
      },

      optional: {
        individual: optional.filter(
          (item) => item.category === "individual"
        ),

        yearSet: optional.filter(
          (item) => item.category === "yearSet"
        ),

        chapter: optional.filter(
          (item) => item.category === "chapter"
        ),

        total: optional.length,
      },

      total: currentYearActive.length,
    };
  }, [obligations, currentYear]);

  // ========================================
  // FILTER
  // ========================================

  const filteredObligations = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    return obligations.filter((obligation) => {
      const matchesCategory =
        !activeCategory ||
        obligation.category === activeCategory;

      const matchesSearch =
        !normalizedSearch ||
        obligation.name
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        obligation.description
          ?.toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        !statusFilter ||
        (statusFilter === "active"
          ? obligation.isActive === true
          : obligation.isActive !== true);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    obligations,
    activeCategory,
    search,
    statusFilter,
  ]);

  // ========================================
  // PAGINATION
  // ========================================

  const totalPages = Math.max(
  1,
  Math.ceil(
    filteredObligations.length / itemsPerPage
  )
);

useEffect(() => {
  if (currentPage > totalPages) {
    setCurrentPage(totalPages);
  }
}, [currentPage, totalPages]);

  const paginatedObligations =
    filteredObligations.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );

  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  const handlePrevious = () => {
    if (!canGoPrevious) return;

    setCurrentPage((page) => page - 1);
  };

  const handleNext = () => {
    if (!canGoNext) return;

    setCurrentPage((page) => page + 1);
  };

  // ========================================
  // FORM HELPERS
  // ========================================

  const resetForm = () => {
    setForm({
      ...emptyForm,
      year: getCurrentNosaYear(),
      isOptional: false,
      paymentPlans: [
        {
          frequency: "annual",
          amount: "",
          isActive: true,
        },
      ],
    });
  };

  const openCreateModal = () => {
    resetForm();
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    if (saving) return;

    setCreateModalOpen(false);
    resetForm();
  };

  const openViewModal = (obligation) => {
    setSelectedObligation(obligation);
    setViewModalOpen(true);
  };

  const closeViewModal = () => {
    if (statusLoading) return;

    setViewModalOpen(false);
    setSelectedObligation(null);
  };

  const openEditModal = (obligation) => {
    setSelectedObligation(obligation);

    setForm({
      name: obligation.name || "",
      description: obligation.description || "",
      category: obligation.category || "individual",
      amount: obligation.amount ?? "",
      year:
        obligation.year ??
        getCurrentNosaYear(),

      dueDate: obligation.dueDate
        ? new Date(obligation.dueDate)
          .toISOString()
          .split("T")[0]
        : "",

      // Preserve optional status
      isOptional: obligation.isOptional === true,

      paymentPlans:
        obligation.paymentPlans?.length
          ? obligation.paymentPlans.map(
            (plan) => ({
              frequency: plan.frequency,
              amount: plan.amount ?? "",
              isActive:
                plan.isActive !== false,
            })
          )
          : [
            {
              frequency: "annual",
              amount: "",
              isActive: true,
            },
          ],
    });

    setViewModalOpen(false);
    setEditModalOpen(true);
  };

  const closeEditModal = () => {
    if (saving) return;

    setEditModalOpen(false);
    setSelectedObligation(null);
    resetForm();
  };

  // ========================================
  // FORM INPUT
  // ========================================

  const handleFormChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handlePaymentPlanChange = (
    index,
    field,
    value
  ) => {
    setForm((previous) => {
      const paymentPlans = [
        ...previous.paymentPlans,
      ];

      paymentPlans[index] = {
        ...paymentPlans[index],
        [field]: value,
      };

      return {
        ...previous,
        paymentPlans,
      };
    });
  };

  const addPaymentPlan = () => {
    setForm((previous) => ({
      ...previous,
      paymentPlans: [
        ...previous.paymentPlans,
        {
          frequency: "annual",
          amount: "",
          isActive: true,
        },
      ],
    }));
  };

  const removePaymentPlan = (index) => {
    setForm((previous) => {
      if (previous.paymentPlans.length <= 1) {
        return previous;
      }

      return {
        ...previous,
        paymentPlans:
          previous.paymentPlans.filter(
            (_, planIndex) =>
              planIndex !== index
          ),
      };
    });
  };

  // ========================================
  // VALIDATE FORM
  // ========================================

  const validateForm = () => {
    if (!form.name.trim()) {
      showAlert(
        "error",
        "Obligation name is required."
      );

      return false;
    }

    if (
      form.amount === "" ||
      Number(form.amount) < 0
    ) {
      showAlert(
        "error",
        "Please enter a valid obligation amount."
      );

      return false;
    }

    if (
      !form.year ||
      Number(form.year) < 1900
    ) {
      showAlert(
        "error",
        "Please enter a valid obligation year."
      );

      return false;
    }

    for (const plan of form.paymentPlans) {
      if (
        !plan.frequency ||
        plan.amount === "" ||
        Number(plan.amount) < 0
      ) {
        showAlert(
          "error",
          "Please complete all payment plan fields."
        );

        return false;
      }
    }

    return true;
  };

  // ========================================
  // BUILD PAYLOAD
  // ========================================

  const buildPayload = () => {
    return {
      name: form.name.trim(),

      description:
        form.description.trim(),

      category: form.category,

      amount: Number(form.amount),

      year: Number(form.year),

      dueDate: form.dueDate || null,

      // Optional obligations remain separate
      isOptional: form.isOptional === true,

      paymentPlans:
        form.paymentPlans.map((plan) => ({
          frequency: plan.frequency,
          amount: Number(plan.amount),
          isActive:
            plan.isActive !== false,
        })),
    };
  };

  // ========================================
  // CREATE
  // ========================================

  const handleCreate = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);

      const result =
        await createObligation(
          buildPayload()
        );

      showAlert(
        "success",
        result?.message ||
        "Obligation created successfully."
      );

      setCreateModalOpen(false);
      resetForm();

      await loadObligations();

      setCurrentPage(1);
    } catch (error) {
      console.error(
        "Create obligation error:",
        error
      );

      showAlert(
        "error",
        error.message ||
        "Failed to create obligation."
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // UPDATE
  // ========================================

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!selectedObligation?._id) {
      showAlert(
        "error",
        "Obligation could not be identified."
      );

      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);

      const result =
        await updateObligation(
          selectedObligation._id,
          buildPayload()
        );

      showAlert(
        "success",
        result?.message ||
        "Obligation updated successfully."
      );

      setEditModalOpen(false);
      setSelectedObligation(null);
      resetForm();

      await loadObligations();
    } catch (error) {
      console.error(
        "Update obligation error:",
        error
      );

      showAlert(
        "error",
        error.message ||
        "Failed to update obligation."
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // TOGGLE STATUS
  // ========================================

  const handleToggleStatus = async (
    obligation
  ) => {
    if (!obligation?._id) {
      return;
    }

    try {
      setStatusLoading(true);

      const result =
        await toggleObligationStatus(
          obligation._id
        );

      showAlert(
        "success",
        result?.message ||
        "Obligation status updated successfully."
      );

      const updatedObligation =
        result?.obligation;

      if (
        selectedObligation?._id ===
        obligation._id &&
        updatedObligation
      ) {
        setSelectedObligation(
          updatedObligation
        );
      }

      await loadObligations();
    } catch (error) {
      console.error(
        "Toggle obligation status error:",
        error
      );

      showAlert(
        "error",
        error.message ||
        "Failed to update obligation status."
      );
    } finally {
      setStatusLoading(false);
    }
  };


  

  // ========================================
// DELETE INACTIVE OBLIGATION
// ========================================

const openDeleteModal = (obligation) => {
  if (!obligation || obligation.isActive) return;

  setObligationToDelete(obligation);
  setDeleteModalOpen(true);
};
const closeDeleteModal = () => {
  if (deleting) return;

  setDeleteModalOpen(false);
  setObligationToDelete(null);
};

const handleDeleteObligation = async () => {
  if (!obligationToDelete?._id) {
    return;
  }

  try {
    setDeleting(true);

    const result = await deleteInactiveObligation(
      obligationToDelete._id
    );

    setDeleteModalOpen(false);
   
    setObligationToDelete(null);

    // Close the view modal if it is showing this obligation
    if (
      selectedObligation?._id === obligationToDelete._id
    ) {
      setViewModalOpen(false);
      setSelectedObligation(null);
    }

    showAlert(
      "success",
      result?.message || "Obligation deleted successfully."
    );

    setCurrentPage(1)

    await loadObligations();
  } catch (error) {
    console.error("Delete obligation error:", error);

    showAlert(
      "error",
      error.message || "Failed to delete obligation."
    );
  } finally {
    setDeleting(false);
  }
};
  // ========================================
  // TABLE COLUMNS
  // ========================================

  const obligationColumns = [
    {
      key: "obligation",
      label: "Obligation",

      render: (obligation) => (
        <div>
          <p className="font-medium text-(--primary)">
            {obligation.name}
          </p>

          <p className="text-xs text-(--text-muted) mt-0.5">
            {obligation.description ||
              "No description provided."}
          </p>
        </div>
      ),
    },

    {
      key: "category",
      label: "Category",

      render: (obligation) => {
        const labels = {
          individual: "Individual",
          yearSet: "Year Set",
          chapter: "Chapter",
        };

        return (
          <span className="text-(--secondary)">
            {labels[obligation.category] ||
              obligation.category}
          </span>
        );
      },
    },

    // ========================================
    // MANDATORY / OPTIONAL
    // ========================================

    {
      key: "type",
      label: "Type",

      render: (obligation) => {
        const isOptional =
          obligation.isOptional === true;

        return (
          <span
            className={`
              inline-flex
              items-center
              px-2.5
              py-1
              rounded
              text-xs
              font-medium
              ${isOptional
                ? "bg-(--warning-light) text-(--warning)"
                : "bg-(--primary-light) text-(--primary)"
              }
            `}
          >
            {isOptional
              ? "Optional"
              : "Mandatory"}
          </span>
        );
      },
    },

    {
      key: "amount",
      label: "Amount",

      render: (obligation) => (
        <span className="font-medium text-(--primary)">
          ₦
          {Number(
            obligation.amount || 0
          ).toLocaleString()}
        </span>
      ),
    },

    {
      key: "paymentPlan",
      label: "Payment Plan",

      render: (obligation) => (
        <span className="capitalize text-(--secondary)">
          {obligation.paymentPlans?.length
            ? obligation.paymentPlans
              .filter(
                (plan) =>
                  plan.isActive !== false
              )
              .map(
                (plan) =>
                  plan.frequency
              )
              .join(", ")
            : "—"}
        </span>
      ),
    },

    {
      key: "year",
      label: "Year",

      render: (obligation) => (
        <span className="text-(--secondary)">
          {obligation.year}
        </span>
      ),
    },

    {
      key: "status",
      label: "Status",

      render: (obligation) => {
        const statusStyles =
          obligation.isActive
            ? "bg-(--success-light) text-(--success)"
            : "bg-(--bg-soft) text-(--secondary)";

        return (
          <span
            className={`
              inline-flex
              items-center
              px-2.5
              py-1
              rounded
              text-xs
              font-medium
              ${statusStyles}
            `}
          >
            {obligation.isActive
              ? "Active"
              : "Inactive"}
          </span>
        );
      },
    },

   {
  key: "actions",
  label: "Action",

  render: (obligation) => (
    <div className="flex items-center gap-3">

      <button
        type="button"
        className="
          inline-flex
          items-center
          gap-1.5
          text-xs
          font-semibold
          text-(--primary)
          hover:text-(--primary-dark)
          transition-colors
        "
        onClick={() => openViewModal(obligation)}
      >
        <Eye size={15} />
        View
      </button>

      {!obligation.isActive && (
        <button
          type="button"
          className="
            inline-flex
            items-center
            gap-1.5
            text-xs
            font-semibold
            text-(--danger)
            hover:opacity-75
            transition-opacity
          "
          onClick={() => openDeleteModal(obligation)}
        >
          <Trash2 size={14} />
          Delete
        </button>
      )}

    </div>
  ),
},
  ];

  // ========================================
  // RETURN
  // ========================================

  return (
    <div className="p-4">
      <div className="space-y-5">

        {/* ALERT */}

        {alert && (
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() =>
              setAlert(null)
            }
          />
        )}

        {/* HEADER */}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-(--primary)">
              Obligations
            </h1>

            <p className="text-sm text-(--secondary) mt-1">
              Manage NOSA financial obligations,
              dues and payment plans.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="
              h-9
              px-3.5
              rounded
              bg-(--primary)
              text-white
              text-xs
              font-semibold
              inline-flex
              items-center
              justify-center
              gap-2
              hover:opacity-90
              transition-opacity
            "
          >
            <Plus size={15} />
            Create Obligation
          </button>
        </div>

        {/* ========================================
            OVERVIEW CARDS
        ======================================== */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">

          <AdminStatCard
            icon={WalletCards}
            iconBg="bg-(--primary-light)"
            iconClass="text-(--primary)"
            badge="Obligations"
            label="Total Obligations"
            value={stats.total}
            description="All financial obligations"
          />

          <AdminStatCard
            icon={CircleDollarSign}
            iconBg="bg-(--success-light)"
            iconClass="text-(--success)"
            badge="Active"
            label="Active Obligations"
            value={stats.active}
            description="Currently active"
          />

          <AdminStatCard
            icon={Users}
            iconBg="bg-(--primary-light)"
            iconClass="text-(--primary)"
            badge="Mandatory"
            label="Individual"
            value={stats.individual}
            description="Mandatory member obligations"
          />

          <AdminStatCard
            icon={Layers3}
            iconBg="bg-(--primary-light)"
            iconClass="text-(--primary)"
            badge="Mandatory"
            label="Group Obligations"
            value={stats.group}
            description="Year Set & Chapter"
          />

          <AdminStatCard
            icon={CircleDollarSign}
            iconBg="bg-(--warning-light)"
            iconClass="text-(--warning)"
            badge="Optional"
            label="Optional Obligations"
            value={stats.optional}
            description="Separate optional obligations"
          />

        </div>

        {/* ========================================
            CURRENT YEAR BREAKDOWN
        ======================================== */}

        <ObligationBreakdown
          breakdown={obligationBreakdown}
          currentYear={currentYear}
        />

        {/* ERROR */}

        {error && (
          <div
            className="
              bg-(--danger-light)
              border
              border-(--danger)
              rounded
              px-4
              py-3
              flex
              items-center
              justify-between
              gap-3
            "
          >
            <p className="text-xs text-(--danger)">
              {error}
            </p>

            <button
              type="button"
              onClick={loadObligations}
              className="
                text-xs
                font-semibold
                text-(--danger)
                hover:underline
              "
            >
              Retry
            </button>
          </div>
        )}

        {/* ========================================
            OBLIGATION TABLE
        ======================================== */}

        <div className="bg-(--bg-white) border border-(--border) rounded overflow-hidden">

          {/* TABLE HEADER */}

          <div className="px-5 py-4 border-b border-(--border)">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

              <div>
                <h2 className="text-sm font-semibold text-(--primary)">
                  All Obligations
                </h2>

                <p className="text-xs text-(--secondary) mt-1">
                  View and manage registered NOSA
                  financial obligations.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">

                {/* SEARCH */}

                <div className="relative">
                  <Search
                    size={15}
                    className="
                      absolute
                      left-3
                      top-1/2
                      -translate-y-1/2
                      text-(--text-muted)
                    "
                  />

                  <input
                    type="text"
                    placeholder="Search obligations..."
                    value={search}
                    onChange={(e) => {
                      setSearch(
                        e.target.value
                      );

                      setCurrentPage(1);
                    }}
                    className="
                      h-9
                      w-full
                      sm:w-[230px]
                      pl-9
                      pr-3
                      rounded
                      border
                      border-(--border)
                      bg-(--bg-white)
                      text-xs
                      text-(--primary)
                      outline-none
                      focus:border-(--primary)
                    "
                  />
                </div>

                {/* CATEGORY */}

                <select
                  value={activeCategory}
                  onChange={(e) => {
                    setActiveCategory(
                      e.target.value
                    );

                    setCurrentPage(1);
                  }}
                  className="
                    h-9
                    px-3
                    rounded
                    border
                    border-(--border)
                    bg-(--bg-white)
                    text-xs
                    text-(--primary)
                    outline-none
                  "
                >
                  <option value="">
                    All Categories
                  </option>

                  <option value="individual">
                    Individual
                  </option>

                  <option value="yearSet">
                    Year Set
                  </option>

                  <option value="chapter">
                    Chapter
                  </option>
                </select>

                {/* STATUS */}

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(
                      e.target.value
                    );

                    setCurrentPage(1);
                  }}
                  className="
                    h-9
                    px-3
                    rounded
                    border
                    border-(--border)
                    bg-(--bg-white)
                    text-xs
                    text-(--primary)
                    outline-none
                  "
                >
                  <option value="">
                    All Status
                  </option>

                  <option value="active">
                    Active
                  </option>

                  <option value="inactive">
                    Inactive
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* TABLE */}

          <AdminTable
            columns={obligationColumns}
            data={paginatedObligations}
            loading={loading}
            rowKey="_id"
            emptyMessage={
              error
                ? "Unable to load obligations."
                : "No obligations found."
            }
          />

          {/* PAGINATION */}

          {filteredObligations.length > 0 && (
            <div
              className="
                px-5
                py-3
                border-t
                border-(--border)
                flex
                items-center
                justify-between
              "
            >
              <p className="text-xs text-(--primary)">
                Page{" "}
                <span className="font-medium">
                  {currentPage}
                </span>{" "}
                of{" "}
                <span className="font-medium">
                  {totalPages}
                </span>

                <span className="mx-1">
                  •
                </span>

                {filteredObligations.length}{" "}
                obligations
              </p>

              <div className="flex items-center gap-2">

                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={!canGoPrevious}
                  className="
                    w-8
                    h-8
                    rounded-lg
                    border
                    border-(--border)
                    flex
                    items-center
                    justify-center
                    text-(--primary)
                    hover:bg-(--bg-soft)
                    disabled:opacity-40
                    disabled:cursor-not-allowed
                    transition-colors
                  "
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canGoNext}
                  className="
                    w-8
                    h-8
                    rounded-lg
                    border
                    border-(--border)
                    flex
                    items-center
                    justify-center
                    text-(--primary)
                    hover:bg-(--bg-soft)
                    disabled:opacity-40
                    disabled:cursor-not-allowed
                    transition-colors
                  "
                >
                  <ChevronRight size={16} />
                </button>

              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================
          CREATE OBLIGATION MODAL
      ======================================== */}

      {createModalOpen && (
        <ObligationFormModal
          title="Create Obligation"
          description="Create a new NOSA financial obligation and payment plan."
          form={form}
          saving={saving}
          onChange={handleFormChange}
          onPaymentPlanChange={
            handlePaymentPlanChange
          }
          onAddPaymentPlan={
            addPaymentPlan
          }
          onRemovePaymentPlan={
            removePaymentPlan
          }
          onSubmit={handleCreate}
          onClose={closeCreateModal}
          submitLabel="Create Obligation"
        />
      )}

      {/* ========================================
          EDIT OBLIGATION MODAL
      ======================================== */}

      {editModalOpen && (
        <ObligationFormModal
          title="Edit Obligation"
          description="Update the financial obligation and payment plan."
          form={form}
          saving={saving}
          onChange={handleFormChange}
          onPaymentPlanChange={
            handlePaymentPlanChange
          }
          onAddPaymentPlan={
            addPaymentPlan
          }
          onRemovePaymentPlan={
            removePaymentPlan
          }
          onSubmit={handleUpdate}
          onClose={closeEditModal}
          submitLabel="Save Changes"
        />
      )}

      {/* ========================================
          VIEW OBLIGATION MODAL
      ======================================== */}

      {viewModalOpen &&
        selectedObligation && (
          <ObligationViewModal
            obligation={selectedObligation}
            statusLoading={statusLoading}
            onClose={closeViewModal}
            onEdit={() =>
              openEditModal(
                selectedObligation
              )
            }
            onToggleStatus={() =>
              handleToggleStatus(
                selectedObligation
              )
            }
          />
        )}

        {/* ========================================
    DELETE OBLIGATION MODAL
======================================== */}

{deleteModalOpen && obligationToDelete && (
  <DeleteObligationModal
    obligation={obligationToDelete}
    deleting={deleting}
    onClose={closeDeleteModal}
    onConfirm={handleDeleteObligation}
  />
)}
    </div>
  );
  // ,,,.....<<<<<<<<<<<<<<<<<<<<
  // <<<<<<<<<<<<<<<<<<<
};

// ======================================================
// CURRENT YEAR OBLIGATION BREAKDOWN
// ======================================================

const ObligationBreakdown = ({
  breakdown,
  currentYear,
}) => {
  // ========================================
  // MANDATORY CATEGORIES
  // ========================================

  const mandatoryCategories = [
    {
      key: "individual",
      label: "Individual",
      items: breakdown.mandatory.individual,
      className: "text-(--primary)",
    },

    {
      key: "yearSet",
      label: "Year Set",
      items: breakdown.mandatory.yearSet,
      className: "text-(--warning)",
    },

    {
      key: "chapter",
      label: "Chapter",
      items: breakdown.mandatory.chapter,
      className: "text-(--success)",
    },
  ];

  // ========================================
  // OPTIONAL CATEGORIES
  // ========================================

  const optionalCategories = [
    {
      key: "optional-individual",
      label: "Individual",
      items: breakdown.optional.individual,
      className: "text-(--warning)",
    },

    {
      key: "optional-yearSet",
      label: "Year Set",
      items: breakdown.optional.yearSet,
      className: "text-(--warning)",
    },

    {
      key: "optional-chapter",
      label: "Chapter",
      items: breakdown.optional.chapter,
      className: "text-(--warning)",
    },
  ];

  // ========================================
  // RENDER CATEGORY CARDS
  // ========================================

  const renderCategoryCards = (
    categories
  ) => {
    return (
      <div className="space-y-3">
        {categories.map((category) => {
          const totalAmount =
            category.items.reduce(
              (sum, item) =>
                sum +
                Number(item.amount || 0),
              0
            );

          return (
            <div
              key={category.key}
              className="
                rounded
                border
                border-(--border)
                bg-(--bg-light)
                p-4
              "
            >
              <div className="flex items-start justify-between gap-4">

                <div>
                  <p className="text-xs text-(--secondary)">
                    {category.label}
                  </p>

                  <p className="text-lg font-semibold text-(--primary) mt-1">
                    ₦
                    {totalAmount.toLocaleString()}
                  </p>
                </div>

                <span
                  className={`text-[11px] font-medium ${category.className}`}
                >
                  {category.items.length}{" "}
                  {category.items.length ===
                    1
                    ? "obligation"
                    : "obligations"}
                </span>

              </div>

              <div className="mt-3 pt-3 border-t border-(--border) space-y-2">

                {category.items.length >
                  0 ? (
                  category.items.map(
                    (item) => (
                      <div
                        key={item._id}
                        className="
                          flex
                          items-center
                          justify-between
                          gap-3
                        "
                      >
                        <div className="min-w-0">

                          <div className="flex items-center gap-2">

                            <p className="text-xs font-medium text-(--primary) truncate">
                              {item.name}
                            </p>

                            {item.isOptional ===
                              true && (
                                <span
                                  className="
                                  shrink-0
                                  px-1.5
                                  py-0.5
                                  rounded
                                  text-[9px]
                                  font-medium
                                  bg-(--warning-light)
                                  text-(--warning)
                                "
                                >
                                  Optional
                                </span>
                              )}

                          </div>

                          {item
                            .paymentPlans
                            ?.length >
                            0 && (
                              <p className="text-[10px] text-(--text-muted) mt-0.5 capitalize">
                                {item.paymentPlans
                                  .filter(
                                    (
                                      plan
                                    ) =>
                                      plan.isActive !==
                                      false
                                  )
                                  .map(
                                    (
                                      plan
                                    ) =>
                                      plan.frequency
                                  )
                                  .join(
                                    ", "
                                  )}
                              </p>
                            )}

                        </div>

                        <span className="text-xs font-semibold text-(--primary) whitespace-nowrap">
                          ₦
                          {Number(
                            item.amount ||
                            0
                          ).toLocaleString()}
                        </span>
                      </div>
                    )
                  )
                ) : (
                  <p className="text-xs text-(--text-muted)">
                    No{" "}
                    {category.label.toLowerCase()}{" "}
                    obligations configured.
                  </p>
                )}

              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-5">

      {/* ========================================
          MANDATORY OBLIGATIONS
      ======================================== */}

      <div className="bg-(--bg-white) border border-(--border) rounded overflow-hidden">

        <div className="px-5 py-4 border-b border-(--border)">

          <div className="flex items-center justify-between gap-3">

            <div>
              <h2 className="text-sm font-semibold text-(--primary)">
                Mandatory Obligations
              </h2>

              <p className="text-xs text-(--secondary) mt-1">
                Active mandatory financial obligations
                configured for {currentYear}.
              </p>
            </div>

            <span
              className="
                px-2.5
                py-1
                rounded
                text-[11px]
                font-semibold
                bg-(--primary-light)
                text-(--primary)
              "
            >
              {breakdown.mandatory.total}{" "}
              Total
            </span>

          </div>
        </div>

        <div className="p-5">
          {renderCategoryCards(
            mandatoryCategories
          )}
        </div>
      </div>

      {/* ========================================
          OPTIONAL OBLIGATIONS
      ======================================== */}

      <div className="bg-(--bg-white) border border-(--warning) rounded overflow-hidden">

        <div className="px-5 py-4 border-b border-(--border)">

          <div className="flex items-start justify-between gap-3">

            <div>

              <div className="flex items-center gap-2">

                <h2 className="text-sm font-semibold text-(--primary)">
                  Optional Obligations
                </h2>

                <span
                  className="
                    px-2
                    py-0.5
                    rounded
                    text-[10px]
                    font-semibold
                    bg-(--warning-light)
                    text-(--warning)
                  "
                >
                  Optional
                </span>

              </div>

              <p className="text-xs text-(--secondary) mt-1">
                Active optional obligations configured
                for {currentYear}. These do not count
                toward mandatory balances.
              </p>

            </div>

            <span
              className="
                px-2.5
                py-1
                rounded
                text-[11px]
                font-semibold
                bg-(--warning-light)
                text-(--warning)
              "
            >
              {breakdown.optional.total}{" "}
              Total
            </span>

          </div>
        </div>

        <div className="p-5">

          {breakdown.optional.total > 0 ? (
            renderCategoryCards(
              optionalCategories
            )
          ) : (
            <div
              className="
                rounded
                border
                border-dashed
                border-(--border)
                bg-(--bg-light)
                px-4
                py-8
                text-center
              "
            >
              <p className="text-xs font-medium text-(--primary)">
                No optional obligations configured
              </p>

              <p className="text-[11px] text-(--text-muted) mt-1">
                Optional obligations such as insurance
                will appear here.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

// ======================================================
// OBLIGATION FORM MODAL
// ======================================================

const ObligationFormModal = ({
  title,
  description,
  form,
  saving,
  onChange,
  onPaymentPlanChange,
  onAddPaymentPlan,
  onRemovePaymentPlan,
  onSubmit,
  onClose,
  submitLabel,
}) => {
  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        p-4
        bg-black/40
      "
    >
      <div
        className="
          w-full
          max-w-2xl
          max-h-[90vh]
          overflow-y-auto
          bg-(--bg-white)
          rounded
          border
          border-(--border)
          shadow-xl
        "
      >

        {/* HEADER */}

        <div
          className="
            px-5
            py-4
            border-b
            border-(--border)
            flex
            items-center
            justify-between
            gap-4
          "
        >
          <div>
            <h2 className="text-sm font-semibold text-(--primary)">
              {title}
            </h2>

            <p className="text-xs text-(--secondary) mt-1">
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="
              w-8
              h-8
              rounded
              flex
              items-center
              justify-center
              text-(--secondary)
              hover:bg-(--bg-soft)
              transition-colors
              disabled:opacity-50
            "
          >
            <X size={17} />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={onSubmit}
          className="p-5 space-y-5"
        >

          {/* BASIC INFORMATION */}

          <div className="space-y-3">

            <h3 className="text-xs font-semibold text-(--primary)">
              Basic Information
            </h3>

            {/* NAME */}

            <div>
              <label className="block text-xs font-medium text-(--primary) mb-1.5">
                Obligation Name
              </label>

              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  onChange(
                    "name",
                    e.target.value
                  )
                }
                placeholder="e.g. Dues & Development Levy"
                maxLength={100}
                className="
                  w-full
                  h-9
                  px-3
                  rounded
                  border
                  border-(--border)
                  bg-(--bg-white)
                  text-xs
                  text-(--primary)
                  outline-none
                  focus:border-(--primary)
                "
              />
            </div>

            {/* DESCRIPTION */}

            <div>
              <label className="block text-xs font-medium text-(--primary) mb-1.5">
                Description
              </label>

              <textarea
                value={form.description}
                onChange={(e) =>
                  onChange(
                    "description",
                    e.target.value
                  )
                }
                placeholder="Describe this obligation..."
                maxLength={500}
                rows={3}
                className="
                  w-full
                  px-3
                  py-2
                  rounded
                  border
                  border-(--border)
                  bg-(--bg-white)
                  text-xs
                  text-(--primary)
                  outline-none
                  focus:border-(--primary)
                  resize-none
                "
              />
            </div>

            {/* CATEGORY + YEAR */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {/* CATEGORY */}

              <div>
                <label className="block text-xs font-medium text-(--primary) mb-1.5">
                  Category
                </label>

                <select
                  value={form.category}
                  onChange={(e) =>
                    onChange(
                      "category",
                      e.target.value
                    )
                  }
                  className="
                    w-full
                    h-9
                    px-3
                    rounded
                    border
                    border-(--border)
                    bg-(--bg-white)
                    text-xs
                    text-(--primary)
                    outline-none
                    focus:border-(--primary)
                  "
                >
                  <option value="individual">
                    Individual
                  </option>

                  <option value="yearSet">
                    Year Set
                  </option>

                  <option value="chapter">
                    Chapter
                  </option>
                </select>
              </div>

              {/* YEAR */}

              <div>
                <label className="block text-xs font-medium text-(--primary) mb-1.5">
                  Year
                </label>

                <input
                  type="number"
                  min="1900"
                  value={form.year}
                  onChange={(e) =>
                    onChange(
                      "year",
                      e.target.value
                    )
                  }
                  className="
                    w-full
                    h-9
                    px-3
                    rounded
                    border
                    border-(--border)
                    bg-(--bg-white)
                    text-xs
                    text-(--primary)
                    outline-none
                    focus:border-(--primary)
                  "
                />
              </div>

            </div>

            {/* ========================================
                MANDATORY / OPTIONAL
            ======================================== */}

            <div>

              <label className="block text-xs font-medium text-(--primary) mb-1.5">
                Obligation Type
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">

                {/* MANDATORY */}

                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      "isOptional",
                      false
                    )
                  }
                  className={`
                    px-3
                    py-3
                    rounded
                    border
                    text-left
                    transition-colors
                    ${form.isOptional === false
                      ? "border-(--primary) bg-(--primary-light)"
                      : "border-(--border) bg-(--bg-white) hover:bg-(--bg-soft)"
                    }
                  `}
                >
                  <div className="flex items-center justify-between gap-3">

                    <p className="text-xs font-semibold text-(--primary)">
                      Mandatory
                    </p>

                    {form.isOptional ===
                      false && (
                        <span className="w-2 h-2 rounded-full bg-(--primary)" />
                      )}

                  </div>

                  <p className="text-[11px] text-(--secondary) mt-1">
                    Included in the member's
                    mandatory balance.
                  </p>
                </button>

                {/* OPTIONAL */}

                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      "isOptional",
                      true
                    )
                  }
                  className={`
                    px-3
                    py-3
                    rounded
                    border
                    text-left
                    transition-colors
                    ${form.isOptional === true
                      ? "border-(--warning) bg-(--warning-light)"
                      : "border-(--border) bg-(--bg-white) hover:bg-(--bg-soft)"
                    }
                  `}
                >
                  <div className="flex items-center justify-between gap-3">

                    <p className="text-xs font-semibold text-(--primary)">
                      Optional
                    </p>

                    {form.isOptional ===
                      true && (
                        <span className="w-2 h-2 rounded-full bg-(--warning)" />
                      )}

                  </div>

                  <p className="text-[11px] text-(--secondary) mt-1">
                    Not included in the member's
                    mandatory balance.
                  </p>
                </button>

              </div>
            </div>

            {/* AMOUNT + DUE DATE */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {/* AMOUNT */}

              <div>
                <label className="block text-xs font-medium text-(--primary) mb-1.5">
                  Total Amount
                </label>

                <div className="relative">

                  <span
                    className="
                      absolute
                      left-3
                      top-1/2
                      -translate-y-1/2
                      text-xs
                      text-(--secondary)
                    "
                  >
                    ₦
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) =>
                      onChange(
                        "amount",
                        e.target.value
                      )
                    }
                    placeholder="0"
                    className="
                      w-full
                      h-9
                      pl-8
                      pr-3
                      rounded
                      border
                      border-(--border)
                      bg-(--bg-white)
                      text-xs
                      text-(--primary)
                      outline-none
                      focus:border-(--primary)
                    "
                  />

                </div>
              </div>

              {/* DUE DATE */}

              <div>
                <label className="block text-xs font-medium text-(--primary) mb-1.5">
                  Due Date
                </label>

                <div className="relative">

                  <CalendarDays
                    size={14}
                    className="
                      absolute
                      left-3
                      top-1/2
                      -translate-y-1/2
                      text-(--text-muted)
                    "
                  />

                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      onChange(
                        "dueDate",
                        e.target.value
                      )
                    }
                    className="
                      w-full
                      h-9
                      pl-9
                      pr-3
                      rounded
                      border
                      border-(--border)
                      bg-(--bg-white)
                      text-xs
                      text-(--primary)
                      outline-none
                      focus:border-(--primary)
                    "
                  />

                </div>
              </div>

            </div>
          </div>

          {/* ========================================
              PAYMENT PLANS
          ======================================== */}

          <div className="space-y-3">

            <div className="flex items-center justify-between gap-3">

              <div>
                <h3 className="text-xs font-semibold text-(--primary)">
                  Payment Plans
                </h3>

                <p className="text-[11px] text-(--secondary) mt-1">
                  Add the available ways members
                  can satisfy this obligation.
                </p>
              </div>

              <button
                type="button"
                onClick={onAddPaymentPlan}
                className="
                  h-8
                  px-2.5
                  rounded
                  border
                  border-(--border)
                  text-xs
                  font-semibold
                  text-(--primary)
                  hover:bg-(--bg-soft)
                  inline-flex
                  items-center
                  gap-1.5
                  transition-colors
                "
              >
                <Plus size={14} />
                Add Plan
              </button>

            </div>

            <div className="space-y-2">

              {form.paymentPlans.map(
                (plan, index) => (
                  <div
                    key={index}
                    className="
                      p-3
                      rounded
                      border
                      border-(--border)
                      bg-(--bg-light)
                    "
                  >

                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">

                      {/* FREQUENCY */}

                      <div>
                        <label className="block text-[11px] font-medium text-(--primary) mb-1">
                          Frequency
                        </label>

                        <select
                          value={
                            plan.frequency
                          }
                          onChange={(e) =>
                            onPaymentPlanChange(
                              index,
                              "frequency",
                              e.target.value
                            )
                          }
                          className="
                            w-full
                            h-9
                            px-3
                            rounded
                            border
                            border-(--border)
                            bg-(--bg-white)
                            text-xs
                            text-(--primary)
                            outline-none
                          "
                        >
                          <option value="monthly">
                            Monthly
                          </option>

                          <option value="quarterly">
                            Quarterly
                          </option>

                          <option value="annual">
                            Annual
                          </option>
                        </select>
                      </div>

                      {/* AMOUNT */}

                      <div>
                        <label className="block text-[11px] font-medium text-(--primary) mb-1">
                          Amount
                        </label>

                        <div className="relative">

                          <span
                            className="
                              absolute
                              left-3
                              top-1/2
                              -translate-y-1/2
                              text-xs
                              text-(--secondary)
                            "
                          >
                            ₦
                          </span>

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={
                              plan.amount
                            }
                            onChange={(e) =>
                              onPaymentPlanChange(
                                index,
                                "amount",
                                e.target.value
                              )
                            }
                            className="
                              w-full
                              h-9
                              pl-8
                              pr-3
                              rounded
                              border
                              border-(--border)
                              bg-(--bg-white)
                              text-xs
                              text-(--primary)
                              outline-none
                            "
                          />

                        </div>
                      </div>

                      {/* REMOVE */}

                      <div className="flex items-end">

                        <button
                          type="button"
                          onClick={() =>
                            onRemovePaymentPlan(
                              index
                            )
                          }
                          disabled={
                            form.paymentPlans
                              .length <= 1
                          }
                          className="
                            w-9
                            h-9
                            rounded
                            border
                            border-(--border)
                            flex
                            items-center
                            justify-center
                            text-(--danger)
                            hover:bg-(--danger-light)
                            disabled:opacity-40
                            disabled:cursor-not-allowed
                            transition-colors
                          "
                          title="Remove payment plan"
                        >
                          <X size={15} />
                        </button>

                      </div>

                    </div>
                  </div>
                )
              )}

            </div>
          </div>

          {/* ========================================
              ACTIONS
          ======================================== */}

          <div
            className="
              pt-2
              border-t
              border-(--border)
              flex
              items-center
              justify-end
              gap-2
            "
          >

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="
                h-9
                px-3.5
                rounded
                border
                border-(--border)
                text-xs
                font-semibold
                text-(--secondary)
                hover:bg-(--bg-soft)
                disabled:opacity-50
                transition-colors
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="
                h-9
                px-3.5
                rounded
                bg-(--primary)
                text-white
                text-xs
                font-semibold
                inline-flex
                items-center
                justify-center
                gap-2
                hover:opacity-90
                disabled:opacity-60
                disabled:cursor-not-allowed
                transition-opacity
              "
            >

              {saving && (
                <Loader2
                  size={14}
                  className="animate-spin"
                />
              )}

              {saving
                ? "Saving..."
                : submitLabel}

            </button>

          </div>
        </form>
      </div>
    </div>
  );
};

// ======================================================
// VIEW OBLIGATION MODAL
// ======================================================

const ObligationViewModal = ({
  obligation,
  statusLoading,
  onClose,
  onEdit,
  onToggleStatus,
}) => {
  const categoryLabels = {
    individual: "Individual",
    yearSet: "Year Set",
    chapter: "Chapter",
  };

  const formattedDueDate =
    obligation.dueDate
      ? new Date(
        obligation.dueDate
      ).toLocaleDateString(
        "en-NG",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      )
      : "No due date";

  const isOptional =
    obligation.isOptional === true;

  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        p-4
        bg-black/40
      "
    >
      <div
        className="
          w-full
          max-w-lg
          max-h-[90vh]
          overflow-y-auto
          bg-(--bg-white)
          rounded
          border
          border-(--border)
          shadow-xl
        "
      >

        {/* HEADER */}

        <div
          className="
            px-5
            py-4
            border-b
            border-(--border)
            flex
            items-start
            justify-between
            gap-4
          "
        >

          <div>

            <div className="flex items-center gap-2 flex-wrap">

              <h2 className="text-sm font-semibold text-(--primary)">
                {obligation.name}
              </h2>

              {/* TYPE */}

              <span
                className={`
                  inline-flex
                  items-center
                  px-2
                  py-0.5
                  rounded
                  text-[10px]
                  font-medium
                  ${isOptional
                    ? "bg-(--warning-light) text-(--warning)"
                    : "bg-(--primary-light) text-(--primary)"
                  }
                `}
              >
                {isOptional
                  ? "Optional"
                  : "Mandatory"}
              </span>

              {/* STATUS */}

              <span
                className={`
                  inline-flex
                  items-center
                  px-2
                  py-0.5
                  rounded
                  text-[10px]
                  font-medium
                  ${obligation.isActive
                    ? "bg-(--success-light) text-(--success)"
                    : "bg-(--bg-soft) text-(--secondary)"
                  }
                `}
              >
                {obligation.isActive
                  ? "Active"
                  : "Inactive"}
              </span>

            </div>

            <p className="text-xs text-(--secondary) mt-1">
              {obligation.description ||
                "No description provided."}
            </p>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={statusLoading}
            className="
              w-8
              h-8
              rounded
              flex
              items-center
              justify-center
              text-(--secondary)
              hover:bg-(--bg-soft)
              disabled:opacity-50
            "
          >
            <X size={17} />
          </button>

        </div>

        {/* DETAILS */}

        <div className="p-5 space-y-4">

          <div className="grid grid-cols-2 gap-3">

            <DetailItem
              label="Category"
              value={
                categoryLabels[
                obligation.category
                ] || obligation.category
              }
            />

            <DetailItem
              label="Type"
              value={
                isOptional
                  ? "Optional"
                  : "Mandatory"
              }
            />

            <DetailItem
              label="Year"
              value={obligation.year}
            />

            <DetailItem
              label="Total Amount"
              value={`₦${Number(
                obligation.amount || 0
              ).toLocaleString()}`}
            />

            <DetailItem
              label="Due Date"
              value={formattedDueDate}
            />

          </div>

          {/* OPTIONAL NOTICE */}

          {isOptional && (
            <div
              className="
                rounded
                border
                border-(--warning)
                bg-(--warning-light)
                px-3
                py-2.5
              "
            >
              <p className="text-[11px] font-semibold text-(--warning)">
                Optional obligation
              </p>

              <p className="text-[11px] text-(--secondary) mt-0.5">
                This obligation is payable but does not
                contribute to the member's mandatory
                outstanding balance.
              </p>
            </div>
          )}

          {/* PAYMENT PLANS */}

          <div>

            <p className="text-xs font-semibold text-(--primary) mb-2">
              Payment Plans
            </p>

            <div className="space-y-2">

              {obligation.paymentPlans
                ?.length ? (
                obligation.paymentPlans.map(
                  (plan, index) => (
                    <div
                      key={index}
                      className="
                        flex
                        items-center
                        justify-between
                        gap-3
                        px-3
                        py-2.5
                        rounded
                        border
                        border-(--border)
                        bg-(--bg-light)
                      "
                    >

                      <span className="text-xs capitalize text-(--secondary)">
                        {plan.frequency}
                      </span>

                      <span className="text-xs font-semibold text-(--primary)">
                        ₦
                        {Number(
                          plan.amount || 0
                        ).toLocaleString()}
                      </span>

                    </div>
                  )
                )
              ) : (
                <p className="text-xs text-(--text-muted)">
                  No payment plans configured.
                </p>
              )}

            </div>
          </div>

          {/* CREATED */}

          {obligation.createdBy && (
            <div
              className="
                pt-3
                border-t
                border-(--border)
              "
            >

              <p className="text-[11px] text-(--text-muted)">
                Created by
              </p>

              <p className="text-xs font-medium text-(--primary) mt-0.5">
                {obligation.createdBy.firstName ||
                  ""}{" "}
                {obligation.createdBy.lastName ||
                  ""}
              </p>

              {obligation.createdBy.email && (
                <p className="text-[11px] text-(--secondary) mt-0.5">
                  {
                    obligation.createdBy
                      .email
                  }
                </p>
              )}

            </div>
          )}

          {/* ACTIONS */}

          <div
            className="
              pt-3
              border-t
              border-(--border)
              flex
              items-center
              justify-end
              gap-2
            "
          >

            <button
              type="button"
              onClick={onToggleStatus}
              disabled={statusLoading}
              className={`
                h-9
                px-3
                rounded
                border
                text-xs
                font-semibold
                inline-flex
                items-center
                justify-center
                gap-1.5
                transition-colors
                disabled:opacity-60
                disabled:cursor-not-allowed
                ${obligation.isActive
                  ? "border-(--danger) text-(--danger) hover:bg-(--danger-light)"
                  : "border-(--success) text-(--success) hover:bg-(--success-light)"
                }
              `}
            >

              {statusLoading ? (
                <Loader2
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <Power size={14} />
              )}

              {obligation.isActive
                ? "Deactivate"
                : "Activate"}

            </button>

            <button
              type="button"
              onClick={onEdit}
              disabled={statusLoading}
              className="
                h-9
                px-3
                rounded
                bg-(--primary)
                text-white
                text-xs
                font-semibold
                inline-flex
                items-center
                justify-center
                gap-1.5
                hover:opacity-90
                disabled:opacity-60
                transition-opacity
              "
            >
              <Pencil size={14} />
              Edit
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};




// ======================================================
// DELETE OBLIGATION MODAL
// ======================================================

const DeleteObligationModal = ({
  obligation,
  deleting,
  onClose,
  onConfirm,
}) => {
  return (
    <div
      className="
        fixed
        inset-0
        z-[60]
        flex
        items-center
        justify-center
        p-4
        bg-black/40
      "
    >
      <div
        className="
          w-full
          max-w-md
          bg-(--bg-white)
          rounded
          border
          border-(--border)
          shadow-xl
          overflow-hidden
        "
      >
        <div className="p-5">

          <div className="flex items-center gap-3 mb-4">

            <div
              className="
                w-10
                h-10
                rounded-full
                bg-(--danger-light)
                flex
                items-center
                justify-center
                text-(--danger)
              "
            >
              <Trash2 size={19} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-(--primary)">
                Delete Obligation
              </h2>

              <p className="text-xs text-(--secondary) mt-0.5">
                This action cannot be undone.
              </p>
            </div>

          </div>

          <p className="text-xs text-(--secondary) leading-5">
            Are you sure you want to permanently delete
            <span className="font-semibold text-(--primary)">
              {" "}{obligation.name}
            </span>
            ?
          </p>

          <div
            className="
              mt-4
              p-3
              rounded
              border
              border-(--warning)
              bg-(--warning-light)
            "
          >
            <p className="text-xs font-semibold text-(--warning)">
              Important
            </p>

            <ul className="mt-2 space-y-1 text-[11px] text-(--secondary)">
              <li>• Only inactive obligations can be deleted.</li>
              <li>• Obligations with payment history cannot be deleted.</li>
              <li>• Associated empty assignments will also be deleted.</li>
              <li>• This action is permanent.</li>
            </ul>
          </div>

          <div className="flex items-center justify-end gap-2 mt-5">

            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="
                h-9
                px-3.5
                rounded
                border
                border-(--border)
                text-xs
                font-semibold
                text-(--secondary)
                hover:bg-(--bg-soft)
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="
                h-9
                px-3.5
                rounded
                bg-(--danger)
                text-white
                text-xs
                font-semibold
                inline-flex
                items-center
                justify-center
                gap-2
                hover:opacity-90
                disabled:opacity-60
              "
            >
              {deleting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={14} />
                  Delete Permanently
                </>
              )}
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

// ======================================================
// DETAIL ITEM
// ======================================================

const DetailItem = ({
  label,
  value,
}) => {
  return (
    <div
      className="
        p-3
        rounded
        border
        border-(--border)
        bg-(--bg-light)
      "
    >
      <p className="text-[11px] text-(--text-muted)">
        {label}
      </p>

      <p className="text-xs font-semibold text-(--primary) mt-1">
        {value}
      </p>
    </div>
  );
};

export default Obligations;