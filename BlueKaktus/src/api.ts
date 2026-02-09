const API_BASE_URL = 'http://localhost:3001/api';
const REQUEST_TIMEOUT_MS = 5000;

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (e) {
    clearTimeout(timeoutId);
    throw e;
  }
}

/** When backend is unreachable, return demo data so the app is still usable */
async function getWithDemoFallback<T>(fetcher: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fetcher();
  } catch {
    return fallback;
  }
}

// Fallback data when backend is not running (6 customers to match other screens)
const DEMO_CLIENTS = [
  { id: '1', companyName: 'DP Global', contactPerson: 'John', email: 'john@dpglobal.com', adoptionRate: 100, usageFrequency: 'daily', openIssues: 0, pendingCRs: 0, paymentStatus: 'current', healthScore: 95, createdAt: '2024-01-01' },
  { id: '2', companyName: 'Shell Apparels', contactPerson: 'Jane', email: 'jane@shell.com', adoptionRate: 80, usageFrequency: 'weekly', openIssues: 2, pendingCRs: 1, paymentStatus: 'current', healthScore: 82, createdAt: '2024-02-01' },
  { id: '3', companyName: 'Wonderblues', contactPerson: 'Sam', email: 'sam@wonderblues.com', adoptionRate: 80, usageFrequency: 'weekly', openIssues: 1, pendingCRs: 0, paymentStatus: 'current', healthScore: 88, createdAt: '2024-03-01' },
  { id: '4', companyName: 'Fortunex', contactPerson: 'Alex', email: 'alex@fortunex.com', adoptionRate: 100, usageFrequency: 'daily', openIssues: 0, pendingCRs: 0, paymentStatus: 'current', healthScore: 98, createdAt: '2024-04-01' },
  { id: '5', companyName: 'Sahu Global Private Limited (US)', contactPerson: 'Priya', email: 'priya@sahu.com', adoptionRate: 100, usageFrequency: 'daily', openIssues: 0, pendingCRs: 0, paymentStatus: 'current', healthScore: 92, createdAt: '2024-01-15' },
  { id: '6', companyName: 'Sahu Global Private Limited (EU)', contactPerson: 'Raj', email: 'raj@sahu.eu', adoptionRate: 100, usageFrequency: 'daily', openIssues: 0, pendingCRs: 0, paymentStatus: 'current', healthScore: 90, createdAt: '2024-02-15' },
];
const DEMO_ADOPTION = [
  { id: '1', customerName: 'DP Global', planned: 5, soldModules: 5, liveModules: 5, activelyUsed: 'Y' as const },
  { id: '2', customerName: 'Shell Apparels', planned: 4, soldModules: 3, liveModules: 4, activelyUsed: 'N' as const },
  { id: '3', customerName: 'Wonderblues', planned: 4, soldModules: 3, liveModules: 4, activelyUsed: 'N' as const },
  { id: '4', customerName: 'Fortunex', planned: 5, soldModules: 5, liveModules: 5, activelyUsed: 'Y' as const },
  { id: '5', customerName: 'Sahu Global Private Limited (US)', planned: 5, soldModules: 5, liveModules: 5, activelyUsed: 'Y' as const },
  { id: '6', customerName: 'Sahu Global Private Limited (EU)', planned: 5, soldModules: 5, liveModules: 5, activelyUsed: 'Y' as const },
];
const DEMO_DASHBOARD = [
  { id: '1', customerName: 'DP Global', vertical: 'BK Mfg', liveSince: 'Dec-22', csOwner: 'Sarthak', adoptionStatus: 100, issuesStatus: 100, usageStatus: 86, crStatus: 76, paymentStatus: 100 },
  { id: '2', customerName: 'Shell Apparels', vertical: 'BK Mfg', liveSince: 'Aug-23', csOwner: 'Sarthak', adoptionStatus: 80, issuesStatus: 86, usageStatus: 99, crStatus: 100, paymentStatus: 100 },
  { id: '3', customerName: 'Wonderblues', vertical: 'BK Mfg', liveSince: 'Sep-24', csOwner: 'Sarthak', adoptionStatus: 80, issuesStatus: 53, usageStatus: 77, crStatus: 27, paymentStatus: 100 },
  { id: '4', customerName: 'Fortunex', vertical: 'BK Mfg', liveSince: 'Dec-25', csOwner: 'Sarthak', adoptionStatus: 100, issuesStatus: 88, usageStatus: 97, crStatus: 43, paymentStatus: 100 },
  { id: '5', customerName: 'Sahu Global Private Limited (US)', vertical: 'BK Mfg', liveSince: 'Jan-22', csOwner: 'Vaibhav', adoptionStatus: 100, issuesStatus: 53, usageStatus: 100, crStatus: 86, paymentStatus: 100 },
  { id: '6', customerName: 'Sahu Global Private Limited (EU)', vertical: 'BK Mfg', liveSince: 'Feb-22', csOwner: 'Vaibhav', adoptionStatus: 100, issuesStatus: 61, usageStatus: 100, crStatus: 81, paymentStatus: 100 },
];
const DEMO_TICKETS: any[] = [];

export const api = {
  // Authentication
  login: async (username: string, password: string) => {
    return request<{ success: boolean; username: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  // Clients
  getClients: async () => {
    return getWithDemoFallback(() => request('/clients'), DEMO_CLIENTS);
  },
  getClient: async (id: string) => {
    return request(`/clients/${id}`);
  },
  createClient: async (client: any) => {
    return request('/clients', {
      method: 'POST',
      body: JSON.stringify(client),
    });
  },
  updateClient: async (id: string, client: any) => {
    return request(`/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(client),
    });
  },
  deleteClient: async (id: string) => {
    return request(`/clients/${id}`, {
      method: 'DELETE',
    });
  },

  // Adoption
  getAdoptionCustomers: async () => {
    return getWithDemoFallback(() => request('/adoption'), DEMO_ADOPTION);
  },
  createAdoptionCustomer: async (customer: any) => {
    return request('/adoption', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
  },
  updateAdoptionCustomer: async (id: string, customer: any) => {
    return request(`/adoption/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
  },
  deleteAdoptionCustomer: async (id: string) => {
    return request(`/adoption/${id}`, {
      method: 'DELETE',
    });
  },

  // Usage
  getUsageCustomers: async () => {
    return request('/usage');
  },
  createUsageCustomer: async (customer: any) => {
    return request('/usage', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
  },
  updateUsageCustomer: async (id: string, customer: any) => {
    return request(`/usage/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
  },
  deleteUsageCustomer: async (id: string) => {
    return request(`/usage/${id}`, {
      method: 'DELETE',
    });
  },

  // Issues
  getIssueCustomers: async () => {
    return request('/issues');
  },
  createIssueCustomer: async (customer: any) => {
    return request('/issues', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
  },
  updateIssueCustomer: async (id: string, customer: any) => {
    return request(`/issues/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
  },
  deleteIssueCustomer: async (id: string) => {
    return request(`/issues/${id}`, {
      method: 'DELETE',
    });
  },

  // CR
  getCRCustomers: async () => {
    return request('/cr');
  },
  createCRCustomer: async (customer: any) => {
    return request('/cr', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
  },
  updateCRCustomer: async (id: string, customer: any) => {
    return request(`/cr/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
  },
  deleteCRCustomer: async (id: string) => {
    return request(`/cr/${id}`, {
      method: 'DELETE',
    });
  },

  // Payment
  getPaymentCustomers: async () => {
    return request('/payment');
  },
  createPaymentCustomer: async (customer: any) => {
    return request('/payment', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
  },
  updatePaymentCustomer: async (id: string, customer: any) => {
    return request(`/payment/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
  },
  deletePaymentCustomer: async (id: string) => {
    return request(`/payment/${id}`, {
      method: 'DELETE',
    });
  },

  // Dashboard
  getDashboardCustomers: async () => {
    return getWithDemoFallback(() => request('/dashboard'), DEMO_DASHBOARD);
  },
  createDashboardCustomer: async (customer: any) => {
    return request('/dashboard', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
  },
  updateDashboardCustomer: async (id: string, customer: any) => {
    return request(`/dashboard/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
  },
  deleteDashboardCustomer: async (id: string) => {
    return request(`/dashboard/${id}`, {
      method: 'DELETE',
    });
  },

  // Tickets
  getTickets: async (clientName?: string) => {
    const query = clientName ? `?clientName=${encodeURIComponent(clientName)}` : '';
    return getWithDemoFallback(() => request(`/tickets${query}`), DEMO_TICKETS);
  },
  createTicket: async (ticket: any) => {
    return request('/tickets', {
      method: 'POST',
      body: JSON.stringify(ticket),
    });
  },
  updateTicket: async (id: string, ticket: any) => {
    return request(`/tickets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(ticket),
    });
  },
  deleteTicket: async (id: string) => {
    return request(`/tickets/${id}`, {
      method: 'DELETE',
    });
  },
};