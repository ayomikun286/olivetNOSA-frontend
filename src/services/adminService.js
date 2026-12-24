import API from "../config/app.js";

export const getAdminDashboard = async () => {
  const response = await fetch(
    `${API}/api/admin/dashboard`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load admin dashboard."
    );
  }

  return data;
};

export const getAdminMembers = async (
  page = 1,
  limit = 20,
  search = "",
  status = ""
) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.append("search", search.trim());
  }

  if (status) {
    params.append("status", status);
  }

  const response = await fetch(
    `${API}/api/admin/members?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load members."
    );
  }

  return data;
};



// ========================================
// IDENTITY CONFLICT REVIEW
// ========================================

// Get accounts awaiting identity review
export const getPendingDuplicateMembers = async () => {
  const response = await fetch(
    `${API}/api/admin/members/duplicate-review`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load identity conflicts."
    );
  }

  return data;
};

// Resolve an identity conflict
export const resolveDuplicateMember = async (
  userId,
  decision
) => {
  if (!userId) {
    throw new Error("Member ID is required.");
  }

  if (!["cleared", "confirmed"].includes(decision)) {
    throw new Error("Invalid identity review decision.");
  }

  const response = await fetch(
    `${API}/api/admin/members/${userId}/duplicate-review`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ decision }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to resolve identity conflict."
    );
  }

  return data;
};


export const createAdminMember = async (memberData) => {
  const response = await fetch(
    `${API}/api/admin/members`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(memberData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create member."
    );
  }

  return data;
};


// ========================================
// CREATE MEMBER WITHOUT EMAIL
// ========================================

export const createAdminMemberWithoutEmail = async (memberData) => {
  const response = await fetch(
    `${API}/api/admin/members/without-email`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(memberData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create member."
    );
  }

  return data;
};




export const ApproveMember = async (userId) => {
  const response = await 
  fetch( `${API}/api/admin/members/${userId}/approve`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create member."
    );
  }

  return data;

}

export const SuspendMember = async (userId) => {
  const response = await fetch(
    `${API}/api/admin/members/${userId}/suspend`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to suspend member."
    );
  }

  return data;
};


export const ReactivateMember = async (userId) => {
  const response = await fetch(
    `${API}/api/admin/members/${userId}/reactivate`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to reactivate member."
    );
  }

  return data;
};

export const DeleteMember = async (userId) => {
  const response = await fetch(
    `${API}/api/admin/members/${userId}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete member.");
  }

  return data;
};

// ========================================
// OBLIGATIONS
// ========================================

export const getObligations = async ({
  category = "",
  year = "",
  isActive = "",
} = {}) => {
  const params = new URLSearchParams();

  if (category) {
    params.append("category", category);
  }

  if (year) {
    params.append("year", String(year));
  }

  if (isActive !== "") {
    params.append("isActive", String(isActive));
  }

  const query = params.toString();

  const response = await fetch(
    `${API}/api/obligations${query ? `?${query}` : ""}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load obligations."
    );
  }

  return data;
};



// ========================================
// GET SINGLE OBLIGATION
// ========================================

export const getObligation = async (id) => {
  if (!id) {
    throw new Error("Obligation ID is required.");
  }

  const response = await fetch(
    `${API}/api/obligations/${id}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load obligation."
    );
  }

  return data;
};


// ========================================
// CREATE OBLIGATION
// ========================================

export const createObligation = async (obligationData) => {
  const response = await fetch(
    `${API}/api/obligations`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(obligationData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create obligation."
    );
  }

  return data;
};


// ========================================
// UPDATE OBLIGATION
// ========================================

export const updateObligation = async (
  id,
  obligationData
) => {
  if (!id) {
    throw new Error("Obligation ID is required.");
  }

  const response = await fetch(
    `${API}/api/obligations/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(obligationData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update obligation."
    );
  }

  return data;
};


// ========================================
// TOGGLE OBLIGATION STATUS
// ========================================

export const toggleObligationStatus = async (id) => {
  if (!id) {
    throw new Error("Obligation ID is required.");
  }

  const response = await fetch(
    `${API}/api/obligations/${id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update obligation status."
    );
  }

  return data;
};


// ========================================
// DELETE INACTIVE OBLIGATION
// ========================================

export const deleteInactiveObligation = async (id) => {
  if (!id) {
    throw new Error("Obligation ID is required.");
  }

  const response = await fetch(
    `${API}/api/obligations/${id}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to delete obligation."
    );
  }

  return data;
};




export const getAdminPayments = async ({
    page = 1,
    limit = 20,
    search = "",
    status = "",
    gateway = "",
    paymentMethod = "",
    startDate = "",
    endDate = "",
} = {}) => {
    const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
    });

    if (search.trim()) {
        params.append("search", search.trim());
    }

    if (status) {
        params.append("status", status);
    }

    if (gateway) {
        params.append("gateway", gateway);
    }

    if (paymentMethod) {
        params.append("paymentMethod", paymentMethod);
    }

    if (startDate) {
        params.append("startDate", startDate);
    }

    if (endDate) {
        params.append("endDate", endDate);
    }

    const response = await fetch(
        `${API}/api/admin/payments?${params.toString()}`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to load payments."
        );
    }

    return data.data;
};

export const getAdminPaymentById = async (paymentId) => {
    const response = await fetch(
        `${API}/api/admin/payments/${paymentId}`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to load payment details."
        );
    }

    return data.payment;
};


// ========================================
// VERIFY PENDING ADMIN PAYMENT
// ========================================

export const verifyAdminPendingPayment = async (paymentId) => {
    if (!paymentId) {
        throw new Error("Payment ID is required.");
    }

    const response = await fetch(
        `${API}/api/admin/payments/${paymentId}/verify`,
        {
            method: "PATCH",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to verify payment."
        );
    }

    return data;
};



export const recoverAdminPayment = async (paymentId, reason) => {
  if (!paymentId) {
    throw new Error("Payment ID is required.");
  }

  if (!reason?.trim()) {
    throw new Error("Recovery reason is required.");
  }

  const response = await fetch(
    `${API}/api/admin/payments/${paymentId}/recover`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        reason: reason.trim(),
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to recover payment."
    );
  }

  return data;
};



// ========================================
// CALENDAR
// ========================================

// ========================================
// GET ADMIN CALENDAR EVENTS
// ========================================

export const getAdminCalendarEvents = async ({
  year = "",
  month = "",
  category = "",
  status = "",
  search = "",
} = {}) => {
  const params = new URLSearchParams();

  if (year) {
    params.append("year", String(year));
  }

  if (month) {
    params.append("month", String(month));
  }

  if (category) {
    params.append("category", category);
  }

  if (status) {
    params.append("status", status);
  }

  if (search.trim()) {
    params.append("search", search.trim());
  }

  const query = params.toString();

  const response = await fetch(
    `${API}/api/calendar/admin/all${query ? `?${query}` : ""}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load calendar events."
    );
  }

  return data;
};

// ========================================
// GET SINGLE ADMIN CALENDAR EVENT
// ========================================

export const getAdminCalendarEventById = async (id) => {
  if (!id) {
    throw new Error("Calendar event ID is required.");
  }

  const response = await fetch(
    `${API}/api/calendar/admin/${id}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load calendar event."
    );
  }

  return data;
};

// ========================================
// CREATE CALENDAR EVENT
// ========================================

export const createCalendarEvent = async (eventData) => {
  const response = await fetch(
    `${API}/api/calendar/admin`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(eventData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create calendar event."
    );
  }

  return data;
};

// ========================================
// UPDATE CALENDAR EVENT
// ========================================

export const updateCalendarEvent = async (
  id,
  eventData
) => {
  if (!id) {
    throw new Error("Calendar event ID is required.");
  }

  const response = await fetch(
    `${API}/api/calendar/admin/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(eventData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update calendar event."
    );
  }

  return data;
};

// ========================================
// DELETE CALENDAR EVENT
// ========================================

export const deleteCalendarEvent = async (id) => {
  if (!id) {
    throw new Error("Calendar event ID is required.");
  }

  const response = await fetch(
    `${API}/api/calendar/admin/${id}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to delete calendar event."
    );
  }

  return data;
};



// ========================================
// GET ADMIN YEAR SETS
// ========================================

export const getAdminYearSets = async (params = {}) => {
  const searchParams = new URLSearchParams();

  if (params.status) {
    searchParams.append("status", params.status);
  }

  if (params.search?.trim()) {
    searchParams.append("search", params.search.trim());
  }

  const query = searchParams.toString();

  const response = await fetch(
    `${API}/api/year-sets${query ? `?${query}` : ""}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load year sets."
    );
  }

  return data;
};

// ========================================
// GET SINGLE ADMIN YEAR SET
// ========================================

export const getAdminYearSetById = async (id) => {
  if (!id) {
    throw new Error("Year set ID is required.");
  }

  const response = await fetch(
    `${API}/api/year-sets/${id}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load year set."
    );
  }

  return data;
};

// ========================================
// CREATE ADMIN YEAR SET
// ========================================

export const createAdminYearSet = async (yearSetData) => {
  const response = await fetch(`${API}/api/admin/year-sets`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(yearSetData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create Year Set."
    );
  }

  return data;
};

// ========================================
// ASSIGN / REASSIGN YEAR SET LEADER
// ========================================

export const assignYearSetLeader = async (
  yearSetId,
  userId
) => {
  if (!yearSetId) {
    throw new Error("Year set ID is required.");
  }

  if (!userId) {
    throw new Error("User ID is required.");
  }

  const response = await fetch(
    `${API}/api/leadership/year-set/${yearSetId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        userId,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to assign year set leader."
    );
  }

  return data;
};



// ========================================
// GET ADMIN Chapter
// / ========================================

export const getAdminChapters = async (params = {}) => {
  const searchParams = new URLSearchParams();

  if (params.status) {
    searchParams.append("status", params.status);
  }

  if (params.search?.trim()) {
    searchParams.append("search", params.search.trim());
  }

  const query = searchParams.toString();

  const response = await fetch(
    `${API}/api/chapter${query ? `?${query}` : ""}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load chapters."
    );
  }

  return data;
};

export const getAdminChapterById = async (id) => {
  if (!id) {
    throw new Error("Chapter ID is required.");
  }

  const response = await fetch(
    `${API}/api/chapter/${id}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load chapters."
    );
  }

  return data;
};

export const assignChapterLeader = async (
  chapterId,
  userId
) => {
  if (!chapterId) {
    throw new Error("Chapter ID is required.");
  }

  if (!userId) {
    throw new Error("User ID is required.");
  }

  const response = await fetch(
    `${API}/api/leadership/chapter/${chapterId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        userId,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to assign chapter leader."
    );
  }

  return data;
};



/*
|--------------------------------------------------------------------------
| Get All Financial Reports
|--------------------------------------------------------------------------
*/

export const getFinancialReports = async (params = {}) => {
  const searchParams = new URLSearchParams();

  if (params.year) {
    searchParams.append("year", params.year);
  }

  if (params.status) {
    searchParams.append("status", params.status);
  }

  const query = searchParams.toString();

  const response = await fetch(
    `${API}/api/admin/financial-reports${
      query ? `?${query}` : ""
    }`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Failed to load financial reports."
    );
  }

  return data;
};


/*
|--------------------------------------------------------------------------
| Get Financial Report By ID
|--------------------------------------------------------------------------
*/

export const getFinancialReportById = async (id) => {
  if (!id) {
    throw new Error(
      "Financial report ID is required."
    );
  }

  const response = await fetch(
    `${API}/api/admin/financial-reports/${id}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Failed to load financial report."
    );
  }

  return data;
};


/*
|--------------------------------------------------------------------------
| Create Financial Report
|--------------------------------------------------------------------------
*/

export const createFinancialReport = async (
  month,
  year
) => {
  if (!month) {
    throw new Error(
      "Report month is required."
    );
  }

  if (!year) {
    throw new Error(
      "Report year is required."
    );
  }

  const response = await fetch(
    `${API}/api/admin/financial-reports`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        month,
        year,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Failed to create financial report."
    );
  }

  return data;
};


/*
|--------------------------------------------------------------------------
| Update / Regenerate Draft
|--------------------------------------------------------------------------
*/

export const updateFinancialReport = async (id) => {
  if (!id) {
    throw new Error(
      "Financial report ID is required."
    );
  }

  const response = await fetch(
    `${API}/api/admin/financial-reports/${id}`,
    {
      method: "PUT",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Failed to update financial report."
    );
  }

  return data;
};


/*
|--------------------------------------------------------------------------
| Publish Financial Report
|--------------------------------------------------------------------------
*/

export const publishFinancialReport = async (id) => {
  if (!id) {
    throw new Error(
      "Financial report ID is required."
    );
  }

  const response = await fetch(
    `${API}/api/admin/financial-reports/${id}/publish`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Failed to publish financial report."
    );
  }

  return data;
};


/*
|--------------------------------------------------------------------------
| Unpublish Financial Report
|--------------------------------------------------------------------------
*/

export const unpublishFinancialReport = async (id) => {
  if (!id) {
    throw new Error(
      "Financial report ID is required."
    );
  }

  const response = await fetch(
    `${API}/api/admin/financial-reports/${id}/unpublish`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Failed to unpublish financial report."
    );
  }

  return data;
};



// ========================================
// AUDIT LOGS
// ========================================

export const getAdminAuditLogs = async ({
  page = 1,
  limit = 20,
  action = "",
  resource = "",
  from = "",
  to = "",
  search = "",
} = {}) => {
  const params = new URLSearchParams();

  params.append("page", String(page));
  params.append("limit", String(limit));

  if (action) params.append("action", action);
  if (resource) params.append("resource", resource);
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  if (search.trim()) params.append("search", search.trim());

  const response = await fetch(
    `${API}/api/admin/audit-logs?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to load audit logs.");
  }

  return data;
};






// ========================================
// SUPPORT TICKETS
// ========================================

export const getAdminSupportTickets = async ({
  page = 1,
  limit = 20,
  search = "",
  status = "",
  category = "",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) params.append("search", search.trim());
  if (status) params.append("status", status);
  if (category) params.append("category", category);

  const response = await fetch(
    `${API}/api/support/admin?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load support tickets."
    );
  }

  return data;
};

export const getAdminSupportTicketById = async (ticketId) => {
  if (!ticketId) {
    throw new Error("Support ticket ID is required.");
  }

  const response = await fetch(
    `${API}/api/support/${ticketId}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load support ticket."
    );
  }

  return data;
};

export const replyToSupportTicket = async (
  ticketId,
  message
) => {
  if (!ticketId) {
    throw new Error("Support ticket ID is required.");
  }

  if (!message?.trim()) {
    throw new Error("Reply message is required.");
  }

  const response = await fetch(
    `${API}/api/support/${ticketId}/replies`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        message: message.trim(),
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to send reply."
    );
  }

  return data;
};

export const updateSupportTicketStatus = async (
  ticketId,
  status,
  assignedTo = ""
) => {
  if (!ticketId) {
    throw new Error("Support ticket ID is required.");
  }

  const payload = { status };

  if (assignedTo) {
    payload.assignedTo = assignedTo;
  }

  const response = await fetch(
    `${API}/api/support/${ticketId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update support ticket."
    );
  }

  return data;
};





export const assignTeamRole = async ({ email, role }) => {
    const response = await fetch(`${API}/api/admin/team`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, role }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to assign team role.");
    }

    return data;
};



export const getTeamMembers = async () => {
  const response = await fetch(`${API}/api/admin/team`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch team members."
    );
  }

  return data.teamMembers;
};


export const suspendTeamRole = async (memberId) => {
    const response = await fetch(
        `${API}/api/admin/team/${memberId}/suspend`,
        {
            method: "PATCH",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to suspend team role."
        );
    }

    return data;
};



/*
|--------------------------------------------------------------------------
| ADMIN GENERAL SETTINGS
|--------------------------------------------------------------------------
*/

export const getGeneralSettings = async () => {
  const response = await fetch(
    `${API}/api/admin/settings/general`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load general settings."
    );
  }

  return data.settings;
};

export const updateGeneralSettings = async (settings) => {
  const response = await fetch(
    `${API}/api/admin/settings/general`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(settings),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to save general settings."
    );
  }

  return data.settings;
};

export const getPublicGeneralSettings = async () => {
  const response = await fetch(
    `${API}/api/public/settings/general`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load public settings."
    );
  }

  return data.settings;
};




// ========================================
// WEBSITE CONTENT CMS
// ========================================

export const getAdminWebsiteContent = async (pageKey) => {
  const response = await fetch(
    `${API}/api/admin/website-content/${pageKey}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load website content."
    );
  }

  return data.page;
};

export const saveWebsiteContentDraft = async (
  pageKey,
  content
) => {
  const response = await fetch(
    `${API}/api/admin/website-content/${pageKey}/draft`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ content }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to save website content draft."
    );
  }

  return data.page;
};

export const publishWebsiteContent = async (pageKey) => {
  const response = await fetch(
    `${API}/api/admin/website-content/${pageKey}/publish`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to publish website content."
    );
  }

  return data.page;
};


export const uploadWebsiteContentImage = async (image) => {
  const formData = new FormData();
  formData.append("image", image);

  const response = await fetch(
    `${API}/api/admin/website-content/upload-image`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to upload website image."
    );
  }

  return data;
};









// ============================================================
// ADMIN MEMORIAL API
// ============================================================

const adminMemorialRequest = async (path, options = {}) => {
  const response = await fetch(`${API}/api/admin${path}`, {
    credentials: "include",
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to complete memorial request."
    );
  }

  return data;
};

// Get memorial records
export const getAdminMemorials = async ({
  search = "",
  status = "",
} = {}) => {
  const params = new URLSearchParams();

  if (search.trim()) params.set("search", search.trim());
  if (status) params.set("status", status);

  const query = params.toString();

  return adminMemorialRequest(
    `/memorials${query ? `?${query}` : ""}`
  );
};

// Get one memorial
export const getAdminMemorialById = async (id) => {
  return adminMemorialRequest(`/memorials/${id}`);
};

// Create memorial
export const createAdminMemorial = async (formData) => {
  return adminMemorialRequest("/memorials", {
    method: "POST",
    body: formData,
  });
};

// Update memorial
export const updateAdminMemorial = async (id, formData) => {
  return adminMemorialRequest(`/memorials/${id}`, {
    method: "PATCH",
    body: formData,
  });
};

// Delete memorial
export const deleteAdminMemorial = async (id) => {
  return adminMemorialRequest(`/memorials/${id}`, {
    method: "DELETE",
  });
};

// ============================================================
// ADMIN MEMORIAL SUBMISSIONS
// ============================================================

// Get submissions
export const getAdminMemorialSubmissions = async ({
  search = "",
  status = "",
  submissionType = "",
} = {}) => {
  const params = new URLSearchParams();

  if (search.trim()) params.set("search", search.trim());
  if (status) params.set("status", status);
  if (submissionType) params.set("submissionType", submissionType);

  const query = params.toString();

  return adminMemorialRequest(
    `/memorial-submissions${query ? `?${query}` : ""}`
  );
};

// Get one submission
export const getAdminMemorialSubmissionById = async (id) => {
  return adminMemorialRequest(`/memorial-submissions/${id}`);
};

// Approve or reject submission
export const reviewAdminMemorialSubmission = async (
  id,
  { status, adminNotes = "" }
) => {
  return adminMemorialRequest(
    `/memorial-submissions/${id}/review`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status, adminNotes }),
    }
  );
};

// ============================================================
// ADMIN LEGACY LEADERSHIP API
// ============================================================

// Get legacy leaders
export const getAdminLegacyLeaders = async ({
  search = "",
  status = "",
} = {}) => {
  const params = new URLSearchParams();

  if (search.trim()) params.set("search", search.trim());
  if (status) params.set("status", status);

  const query = params.toString();

  return adminMemorialRequest(
    `/legacy-leaders${query ? `?${query}` : ""}`
  );
};

// Get one legacy leader
export const getAdminLegacyLeaderById = async (id) => {
  if (!id) {
    throw new Error("Legacy leader ID is required.");
  }

  return adminMemorialRequest(`/legacy-leaders/${id}`);
};

// Create legacy leader
export const createAdminLegacyLeader = async (formData) => {
  return adminMemorialRequest("/legacy-leaders", {
    method: "POST",
    body: formData,
  });
};

// Update legacy leader
export const updateAdminLegacyLeader = async (id, formData) => {
  if (!id) {
    throw new Error("Legacy leader ID is required.");
  }

  return adminMemorialRequest(`/legacy-leaders/${id}`, {
    method: "PATCH",
    body: formData,
  });
};

// Delete legacy leader
export const deleteAdminLegacyLeader = async (id) => {
  if (!id) {
    throw new Error("Legacy leader ID is required.");
  }

  return adminMemorialRequest(`/legacy-leaders/${id}`, {
    method: "DELETE",
  });
};




// ========================================
// EXPORT ADMIN PAYMENT HISTORY
// ========================================

export const getAdminPaymentHistoryExport = async ({
    startDate,
    endDate,
    search = "",
    status = "",
    gateway = "",
    paymentMethod = "",
} = {}) => {
    if (!startDate || !endDate) {
        throw new Error("Both start and end dates are required.");
    }

    if (startDate > endDate) {
        throw new Error("Start date cannot be after end date.");
    }

    const params = new URLSearchParams({
        startDate,
        endDate,
    });

    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (gateway) params.set("gateway", gateway);
    if (paymentMethod) params.set("paymentMethod", paymentMethod);

    const response = await fetch(
        `${API}/api/admin/payments/export-history?${params.toString()}`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to export payment history."
        );
    }

    return data.data;
};




// ============================================================
// ADMIN DONATIONS API
// ============================================================

export const getAdminDonations = async ({
    page = 1,
    limit = 10,
    search = "",
    status = "",
    gateway = "",
    startDate = "",
    endDate = "",
} = {}) => {
    const params = new URLSearchParams();

    params.set("page", page);
    params.set("limit", limit);

    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (gateway) params.set("gateway", gateway);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);

    return adminMemorialRequest(
        `/donations?${params.toString()}`
    );
};

// Get donation summary
export const getAdminDonationSummary = async () => {
    return adminMemorialRequest("/donations/summary");
};

// Get one donation
export const getAdminDonationById = async (donationId) => {
    if (!donationId) {
        throw new Error("Donation ID is required.");
    }

    return adminMemorialRequest(`/donations/${donationId}`);
};





// ============================================================
// ADMIN NOSA LEADERSHIP API
// ============================================================


export const getAdminNOSALeaders = async ({
  search = "",
  status = "",
} = {}) => {
  const params = new URLSearchParams();

  if (search.trim()) params.set("search", search.trim());
  if (status) params.set("status", status);

  const query = params.toString();

  return adminMemorialRequest(
    `/nosa-leaders${query ? `?${query}` : ""}`
  );
};

// Get one NOSA leader
export const getAdminNOSALeaderById = async (id) => {
  if (!id) {
    throw new Error("NOSA leader ID is required.");
  }

  return adminMemorialRequest(`/nosa-leaders/${id}`);
};

// Create NOSA leader
export const createAdminNOSALeader = async (formData) => {
  return adminMemorialRequest("/nosa-leaders", {
    method: "POST",
    body: formData,
  });
};

// Update NOSA leader
export const updateAdminNOSALeader = async (id, formData) => {
  if (!id) {
    throw new Error("NOSA leader ID is required.");
  }

  return adminMemorialRequest(`/nosa-leaders/${id}`, {
    method: "PATCH",
    body: formData,
  });
};

// Delete NOSA leader
export const deleteAdminNOSALeader = async (id) => {
  if (!id) {
    throw new Error("NOSA leader ID is required.");
  }

  return adminMemorialRequest(`/nosa-leaders/${id}`, {
    method: "DELETE",
  });
};



// ============================================================
// ADMIN TREASURER API
// ============================================================

// Get Treasurer member directory
export const getTreasurerMembers = async ({
  page = 1,
  limit = 20,
  search = "",
  status = "",
  financialStatus = "",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (status) {
    params.set("status", status);
  }

  if (financialStatus) {
    params.set("financialStatus", financialStatus);
  }

  return adminMemorialRequest(
    `/treasurer/members?${params.toString()}`
  );
};


// Get individual member financial details
export const getTreasurerMemberDetails = async (userId) => {
  if (!userId) {
    throw new Error("Member ID is required.");
  }

  return adminMemorialRequest(
    `/treasurer/members/${userId}`
  );
};


// Record offline payment
export const recordTreasurerOfflinePayment = async (paymentData) => {
  if (!paymentData) {
    throw new Error("Payment details are required.");
  }

  return adminMemorialRequest(
    "/treasurer/payments/offline",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(paymentData),
    }
  );
};



// ============================================================
// TREASURER YEAR SET API
// ============================================================

// Get Year Set financial records
export const getTreasurerYearSets = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  return adminMemorialRequest(
    `/treasurer/year-sets?${params.toString()}`
  );
};


// Get one Year Set's financial details
export const getTreasurerYearSetDetails = async (yearSetId) => {
  if (!yearSetId) {
    throw new Error("Year Set ID is required.");
  }

  return adminMemorialRequest(
    `/treasurer/year-sets/${yearSetId}`
  );
};


// Record Year Set offline payment
export const recordTreasurerYearSetOfflinePayment = async (
  yearSetId,
  paymentData
) => {
  if (!yearSetId) {
    throw new Error("Year Set ID is required.");
  }

  return adminMemorialRequest(
    `/treasurer/year-sets/${yearSetId}/offline-payment`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(paymentData),
    }
  );
};



// ============================================================
// TREASURER CHAPTER API
// ============================================================

// Get Chapter financial records
export const getTreasurerChapters = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  return adminMemorialRequest(
    `/treasurer/chapters?${params.toString()}`
  );
};


// Get one Chapter's financial details
export const getTreasurerChapterDetails = async (chapterId) => {
  if (!chapterId) {
    throw new Error("Chapter ID is required.");
  }

  return adminMemorialRequest(
    `/treasurer/chapters/${chapterId}`
  );
};


// Record Chapter offline payment
export const recordTreasurerChapterOfflinePayment = async (
  chapterId,
  paymentData
) => {
  if (!chapterId) {
    throw new Error("Chapter ID is required.");
  }

  return adminMemorialRequest(
    `/treasurer/chapters/${chapterId}/offline-payment`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(paymentData),
    }
  );
};







// ========================================
// PRESIDENT APPOINTMENT
// ========================================

export const assignPresident = async (userId) => {
  if (!userId) {
    throw new Error("Member ID is required.");
  }

  const response = await fetch(
    `${API}/api/admin/team/president`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ userId }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to appoint President."
    );
  }

  return data;
};




// ============================================================
// ADMIN EXCOM MANAGEMENT API
// ============================================================

const adminExcomRequest = async (path, options = {}) => {
  const response = await fetch(
    `${API}/api/excom/history${path}`,
    {
      credentials: "include",
      ...options,
    }
  );

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to complete EXCOM request."
    );
  }

  return data;
};

// Get all presidential tenures
export const getAdminPresidentialTenures = async () => {
  return adminExcomRequest("/tenures");
};

// Get presidential tenure details
export const getAdminPresidentialTenureDetails = async (tenureId) => {
  if (!tenureId) {
    throw new Error("Presidential tenure ID is required.");
  }

  return adminExcomRequest(`/tenures/${tenureId}`);
};

// Export tenure discussions as PDF
export const exportAdminPresidentialTenurePDF = async (tenureId) => {
    if (!tenureId) {
        throw new Error("Presidential tenure ID is required.");
    }

    const response = await fetch(
        `${API}/api/excom/history/tenures/${tenureId}/export`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    if (!response.ok) {
        const contentType = response.headers.get("content-type") || "";

        let message = "Unable to export EXCOM discussion archive.";

        if (contentType.includes("application/json")) {
            const data = await response.json();
            message = data.message || message;
        } else {
            const text = await response.text();

            if (text) message = text;
        }

        throw new Error(message);
    }

    return response.blob();
};

// Get EXCOM members for a tenure
export const getAdminExcomMembers = async (tenureId) => {
  if (!tenureId) {
    throw new Error("Presidential tenure ID is required.");
  }

  return adminExcomRequest(`/tenures/${tenureId}/members`);
};

// Appoint an EXCOM member
export const assignAdminExcomMember = async (memberData) => {
  return adminExcomRequest("/members", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(memberData),
  });
};

// Update an EXCOM member's position
export const updateAdminExcomMember = async (
  membershipId,
  memberData
) => {
  if (!membershipId) {
    throw new Error("EXCOM membership ID is required.");
  }

  return adminExcomRequest(`/members/${membershipId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(memberData),
  });
};

// Remove an EXCOM member
export const removeAdminExcomMember = async (membershipId) => {
  if (!membershipId) {
    throw new Error("EXCOM membership ID is required.");
  }

  return adminExcomRequest(`/members/${membershipId}/remove`, {
    method: "PATCH",
  });
};








// ============================================================
// ADMIN STEWARDSHIP MANAGEMENT API
// ============================================================

const adminStewardshipRequest = async (path, options = {}) => {
  const response = await fetch(`${API}/api/stewardship-reports${path}`, {
    credentials: "include",
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    throw new Error(data.message || "Unable to complete stewardship request.");
  }

  return data;
};

// Get all stewardship reports
export const getAdminStewardshipReports = async () => {
  return adminStewardshipRequest("/admin");
};

// Archive all published reports belonging to a President
export const archivePresidentStewardshipReports = async (presidentId) => {
  if (!presidentId) {
    throw new Error("President ID is required.");
  }

  return adminStewardshipRequest(
    `/admin/presidents/${presidentId}/archive`,
    { method: "PATCH" }
  );
};

// Restore all archived reports belonging to a President
export const restorePresidentStewardshipReports = async (presidentId) => {
  if (!presidentId) {
    throw new Error("President ID is required.");
  }

  return adminStewardshipRequest(
    `/admin/presidents/${presidentId}/restore`,
    { method: "PATCH" }
  );
};


// Get all Presidents for stewardship assignment
export const getStewardshipPresidents = async () => {
    return adminStewardshipRequest("/admin/presidents");
};

// Create stewardship report as Super Admin
export const createAdminStewardshipReport = async (formData) => {
    return adminStewardshipRequest("/", {
        method: "POST",
        body: formData,
    });
};












// ============================================================
// ADMIN EMAIL QUEUE API
// ============================================================

// Get queue summary
export const getEmailQueueSummary = async () => {
    return adminMemorialRequest("/email-queue/summary");
};

// Get email jobs
export const getAdminEmailJobs = async ({
    page = 1,
    limit = 20,
    search = "",
    status = "",
    category = "",
} = {}) => {
    const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
    });

    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (category) params.set("category", category);

    return adminMemorialRequest(
        `/email-queue/jobs?${params.toString()}`
    );
};

// Get one email job
export const getEmailJobDetails = async (jobId) => {
    if (!jobId) throw new Error("Email job ID is required.");

    return adminMemorialRequest(`/email-queue/jobs/${jobId}`);
};

// Get worker history
export const getEmailQueueRuns = async ({
    page = 1,
    limit = 20,
} = {}) => {
    const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
    });

    return adminMemorialRequest(
        `/email-queue/runs?${params.toString()}`
    );
};

// Retry failed job
export const retryFailedEmailJob = async (jobId) => {
    return adminMemorialRequest(
        `/email-queue/jobs/${jobId}/retry`,
        { method: "PATCH" }
    );
};

// Cancel pending job
export const cancelEmailJob = async (jobId) => {
    return adminMemorialRequest(
        `/email-queue/jobs/${jobId}/cancel`,
        { method: "PATCH" }
    );
};

// Mark uncertain job as sent
export const markUncertainEmailAsSent = async (jobId) => {
    return adminMemorialRequest(
        `/email-queue/jobs/${jobId}/mark-sent`,
        { method: "PATCH" }
    );
};

// Retry uncertain job
export const retryUncertainEmailJob = async (jobId) => {
    return adminMemorialRequest(
        `/email-queue/jobs/${jobId}/retry-uncertain`,
        { method: "PATCH" }
    );
};






// ============================================================
// ADMIN INSURANCE MANAGEMENT API
// ============================================================

// Get insurance summary and paginated member records
export const getInsuranceRecords = async ({
  page = 1,
  limit = 20,
  search = "",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  return adminMemorialRequest(
    `/insurance?${params.toString()}`
  );
};


// Get one member's full insurance details
export const getInsuranceMemberDetails = async (userId) => {
  if (!userId) {
    throw new Error("Member ID is required.");
  }

  return adminMemorialRequest(
    `/insurance/${userId}`
  );
};
