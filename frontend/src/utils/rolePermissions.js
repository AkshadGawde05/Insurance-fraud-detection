// Role-Based Access Control (RBAC) Configuration
// Defines what pages and features each role can access

export const ROLES = {
  MANAGER: "manager",
  OBSERVER: "observer",
  OPERATOR: "operator",
  CUSTOMER: "customer",
};

// Define permissions for each role
export const ROLE_PERMISSIONS = {
  [ROLES.MANAGER]: {
    canAccessDashboard: true,
    canManageStaff: true,
    canAddStaff: true,
    canViewUsers: true,
    canManageClaims: true,
    canManageGST: true,
    canManageNotes: true,
    canManagePolicies: true,
    canAddPolicy: true,
    canViewPolicies: true,
    canManagePolicyFor: true,
    canManageDocumentType: true,
    canManageTax: true,
    pages: [
      "/dashboard",
      "/staff-management",
      "/staff-management/users",
      "agement/add",
      "/dashboard/claims",
      "/dashboard/gst",
      "/dashboard/notes",
      "/dashboard/policies",
      "/dashboard/policies/add",
      "/dashboard/policy-for",
      "/dashboard/document-type",
      "/dashboard/tax",
    ],
  },
  [ROLES.OBSERVER]: {
    canAccessDashboard: true,
    canManageStaff: false,
    canAddStaff: false,
    canViewUsers: true,
    canManageClaims: false,
    canManageGST: false,
    canManageNotes: false,
    canManagePolicies: false,
    canAddPolicy: false,
    canViewPolicies: true,
    canManagePolicyFor: false,
    canManageDocumentType: false,
    canManageTax: false,
    pages: ["/dashboard", "/gement/users", "/dashboard/policies"],
  },
  [ROLES.OPERATOR]: {
    canAccessDashboard: true,
    canManageStaff: false,
    canAddStaff: false,
    canViewUsers: false,
    canManageClaims: true,
    canManageGST: true,
    canManageNotes: true,
    canManagePolicies: false,
    canAddPolicy: false,
    canViewPolicies: true,
    canManagePolicyFor: false,
    canManageDocumentType: false,
    canManageTax: false,
    pages: [
      "/dashboard",
      "/dashboard/claims",
      "/dashboard/gst",
      "/dashboard/notes",
      "/dashboard/policies",
    ],
  },
  [ROLES.CUSTOMER]: {
    canAccessDashboard: true,
    canManageStaff: false,
    canAddStaff: false,
    canViewUsers: false,
    canManageClaims: false,
    canManageGST: false,
    canManageNotes: false,
    canManagePolicies: false,
    canAddPolicy: false,
    canViewPolicies: true,
    canManagePolicyFor: false,
    canManageDocumentType: false,
    canManageTax: false,
    pages: ["/dashboard", "/dashboard/policies"],
  },
};

/**
 * Check if a user has permission to access a specific page
 * @param {string} userRole - The user's role
 * @param {string} page - The page path to check
 * @returns {boolean} - Whether the user has access
 */
export const hasPageAccess = (userRole, page) => {
  if (!userRole || !ROLE_PERMISSIONS[userRole]) {
    return false;
  }

  const permissions = ROLE_PERMISSIONS[userRole];
  return permissions.pages.some((allowedPage) => {
    // Exact match or parent path match
    return page === allowedPage || page.startsWith(allowedPage + "/");
  });
};

/**
 * Check if a user has a specific permission
 * @param {string} userRole - The user's role
 * @param {string} permission - The permission to check (e.g., 'canManageStaff')
 * @returns {boolean} - Whether the user has the permission
 */
export const hasPermission = (userRole, permission) => {
  if (!userRole || !ROLE_PERMISSIONS[userRole]) {
    return false;
  }

  return ROLE_PERMISSIONS[userRole][permission] || false;
};

/**
 * Get all allowed pages for a user role
 * @param {string} userRole - The user's role
 * @returns {Array} - Array of allowed page paths
 */
export const getAllowedPages = (userRole) => {
  if (!userRole || !ROLE_PERMISSIONS[userRole]) {
    return [];
  }

  return ROLE_PERMISSIONS[userRole].pages;
};

/**
 * Filter menu items based on user role permissions
 * @param {Array} menuItems - Array of menu item objects
 * @param {string} userRole - The user's role
 * @returns {Array} - Filtered menu items
 */
export const filterMenuByRole = (menuItems, userRole) => {
  if (!userRole || !ROLE_PERMISSIONS[userRole]) {
    return [];
  }

  const permissions = ROLE_PERMISSIONS[userRole];

  return menuItems.filter((item) => {
    // Always show section headers
    if (item.section) {
      return true;
    }

    // Check expandable menu items
    if (item.expandable && item.submenu) {
      // Filter submenu items
      item.submenu = item.submenu.filter((subItem) =>
        hasPageAccess(userRole, subItem.path),
      );
      // Only show parent if it has accessible submenu items
      return item.submenu.length > 0;
    }

    // Check regular menu items
    if (item.path) {
      return hasPageAccess(userRole, item.path);
    }

    return false;
  });
};
