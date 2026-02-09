// BlueKaktus createTicket Browser Tool
// Copy and paste this entire script into your browser console to test createTicket

(function() {
  const API_BASE_URL = 'http://localhost:3001/api';

  async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async function createTicket(ticket) {
    return request('/tickets', {
      method: 'POST',
      body: JSON.stringify(ticket),
    });
  }

  // Make it available globally
  window.createTicket = createTicket;
  window.bkAPI = {
    createTicket,
    request,
    API_BASE_URL
  };

  console.log('%c🎫 BlueKaktus Ticket Tool Loaded!', 'color: #60a5fa; font-size: 16px; font-weight: bold;');
  console.log('%cUsage:', 'color: #10b981; font-weight: bold;');
  console.log('  createTicket({ ticketNo: "TKT-001", reportDate: "2024-01-01", ... })');
  console.log('  Or use: bkAPI.createTicket(...)');
  console.log('\n%cExample:', 'color: #fbbf24; font-weight: bold;');
  console.log(`
createTicket({
  ticketNo: 'TKT-001',
  reportDate: '2024-01-15',
  ticketType: 'Bug',
  module: 'Payment',
  ticketPriority: 'High',
  callDesc: 'Payment gateway not working',
  clientName: 'Test Client',
  ticketStatus: 'Open',
  entryBy: 'John Doe',
  currOwner: 'Jane Smith',
  targetDate: '2024-01-20',
  clientTargetDate: '2024-01-18'
}).then(result => {
  console.log('✅ Ticket created:', result);
}).catch(error => {
  console.error('❌ Error:', error.message);
});
  `);
})();
