# BlueKaktus Backend API

Backend server for the BlueKaktus application.

## Installation

```bash
npm install
```

## Running the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

The server will run on `http://localhost:3001` by default.

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login

### Clients
- `GET /api/clients` - Get all clients
- `GET /api/clients/:id` - Get client by ID
- `POST /api/clients` - Create client
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

### Adoption Tracker
- `GET /api/adoption` - Get all adoption customers
- `GET /api/adoption/:id` - Get adoption customer by ID
- `POST /api/adoption` - Create adoption customer
- `PUT /api/adoption/:id` - Update adoption customer
- `DELETE /api/adoption/:id` - Delete adoption customer

### Usage Tracker
- `GET /api/usage` - Get all usage customers
- `GET /api/usage/:id` - Get usage customer by ID
- `POST /api/usage` - Create usage customer
- `PUT /api/usage/:id` - Update usage customer
- `DELETE /api/usage/:id` - Delete usage customer

### Issues Tracker
- `GET /api/issues` - Get all issue customers
- `GET /api/issues/:id` - Get issue customer by ID
- `POST /api/issues` - Create issue customer
- `PUT /api/issues/:id` - Update issue customer
- `DELETE /api/issues/:id` - Delete issue customer

### CR Tracker
- `GET /api/cr` - Get all CR customers
- `GET /api/cr/:id` - Get CR customer by ID
- `POST /api/cr` - Create CR customer
- `PUT /api/cr/:id` - Update CR customer
- `DELETE /api/cr/:id` - Delete CR customer

### Payment Tracker
- `GET /api/payment` - Get all payment customers
- `GET /api/payment/:id` - Get payment customer by ID
- `POST /api/payment` - Create payment customer
- `PUT /api/payment/:id` - Update payment customer
- `DELETE /api/payment/:id` - Delete payment customer

### Dashboard
- `GET /api/dashboard` - Get all dashboard customers
- `GET /api/dashboard/:id` - Get dashboard customer by ID
- `POST /api/dashboard` - Create dashboard customer
- `PUT /api/dashboard/:id` - Update dashboard customer
- `DELETE /api/dashboard/:id` - Delete dashboard customer

### Tickets
- `GET /api/tickets` - Get all tickets (optional query: ?clientName=...)
- `GET /api/tickets/:id` - Get ticket by ID
- `POST /api/tickets` - Create ticket
- `PUT /api/tickets/:id` - Update ticket
- `DELETE /api/tickets/:id` - Delete ticket

### Health Check
- `GET /api/health` - Health check endpoint
