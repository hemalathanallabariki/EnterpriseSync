🏢 ERP + CRM Operations Portal
A comprehensive, full-stack Enterprise Resource Planning (ERP) and Customer Relationship Management (CRM) portal. This system manages customer lifecycles, real-time inventory tracking, and sales challan generation with strict business rules to prevent negative stock.

🏗 Architecture Overview
The application follows a standard Client-Server Architecture separating the presentation layer from business logic and data storage.

Frontend (Client): Developed using React.js and Vite, providing a Single Page Application (SPA) experience. It communicates with the backend via RESTful API calls using Axios.

Backend (Server): Built on Node.js and Express.js with TypeScript. It serves as a secure RESTful API gateway, enforcing Role-Based Access Control (RBAC), JWT authentication, and complex business logic (e.g., atomic inventory deduction).

Database: PostgreSQL managed via Prisma ORM for relational data integrity, schema migrations, and strict type safety.

Cloud Storage & File Processing: AWS S3 is used for scalable product image storage. PDFKit is used server-side to dynamically generate invoice PDFs.

📸 System Previews & Execution
1. Main Dashboard & Low Stock Alerts
The dashboard provides a high-level overview of daily operations, focusing on critical metrics and low-stock alerts that require immediate attention.
<img width="1024" height="559" alt="image" src="https://github.com/user-attachments/assets/f6a5f8ce-4175-4039-8994-0d9777a13da9" />


2. CRM Module: Customer Management
This module tracks all customer data, including business types, GST details, and follow-up schedules.
<img width="1024" height="559" alt="image" src="https://github.com/user-attachments/assets/b99efed2-e5d1-4de6-a9e7-ceaf08235833" />


3. Inventory & Product Management
Provides real-time tracking of stock levels, warehouse locations, and product image integrations via AWS S3.
<img width="1024" height="559" alt="image" src="https://github.com/user-attachments/assets/238b8d8c-60ea-4ff6-9add-fd2d9f90d1bb" />


4. Sales Challan Generation
The core operational screen where sales are drafted and confirmed. Confirmed challans automatically deduct from the inventory database.
<img width="1024" height="559" alt="image" src="https://github.com/user-attachments/assets/63633f6d-465a-41f1-9f5c-e4348b0f6596" />


⚙️ Environment Variables Management
Environment variables are rigorously managed using .env files to ensure sensitive credentials (like DB URIs, JWT secrets, and AWS keys) are never hardcoded into the repository.

Backend .env (Must be placed in /backend/.env)


Code snippet
VITE_API_URL="http://localhost:5000" # Use EC2 IP for production
💻 Local Setup & Execution
Follow these steps to run the project locally on your machine.

Prerequisites
Node.js (v18+)

PostgreSQL installed and running locally.

An AWS Account (for S3 keys).

Step 1: Database Setup
Create a local PostgreSQL database named erp_db.

Update the DATABASE_URL in your backend .env file.

Step 2: Backend Setup
Bash
cd backend
npm install
# Push schema to the database
npx prisma db push
# (Optional) Seed the database if a seed file is provided
npx prisma db seed
# Start the backend server
npm run dev
The server will start on http://localhost:5000.

Step 3: Frontend Setup
Open a new terminal window.

Bash
cd frontend
npm install
# Start the Vite development server
npm run dev
The React app will be accessible at http://localhost:5173.

🚀 Server Setup & Deployment Instructions
The application is deployed on Amazon Web Services (AWS) utilizing EC2 for the Node.js backend, RDS for PostgreSQL, and S3 for static assets and file uploads.

1. Database (AWS RDS)
Provisioned an Amazon RDS instance running PostgreSQL.

Configured security groups to allow inbound traffic on port 5432 from the EC2 instance.

Obtained the RDS endpoint and updated the DATABASE_URL in the production .env.

2. File Storage (AWS S3)
Created an S3 bucket configured for public read access (via Bucket Policy) for serving product images.

Generated IAM credentials with AmazonS3FullAccess to be used by the backend.

3. Backend Deployment (AWS EC2)
Launched an Ubuntu EC2 instance and configured Security Groups to open ports 22 (SSH), 80 (HTTP), 443 (HTTPS), and 5000 (Backend API).

Server Setup Execution:

Bash
# SSH into EC2
sudo apt update && sudo apt install nodejs npm -y
sudo npm install -g pm2

# Clone repository and setup backend
git clone <repository_url>
cd erp-portal/backend
npm install
npx prisma generate
npx prisma db push
npm run build

# Create production environment variables
nano .env # Paste in RDS URL, AWS Keys, etc.

# Run application using PM2 to keep it alive
pm2 start dist/server.js --name "erp-backend"
pm2 save
pm2 startup
4. Frontend Deployment
Updated VITE_API_URL to point to the public IP of the EC2 instance.

Ran npm run build in the frontend directory.

The contents of the dist/ folder were uploaded to Vercel (or an AWS S3 bucket configured for static website hosting) for global CDN delivery.

🧠 Assumptions Made
To scope the project effectively, the following business logic assumptions were implemented:

User Provisioning: There is no public "Sign Up" route. Enterprise software requires users to be created by the Admin directly in the database or via an admin-only endpoint.

Immutability of Challans: Once a Challan's status is moved to CONFIRMED, it cannot be edited. This ensures that stock deduction logs and financial snapshots remain perfectly synced and auditable.

Currency: All financial calculations (unitPrice, totals) assume a unified currency base (e.g., USD or INR) and do not currently handle multi-currency conversions.

Stock Movement Logging: Any confirmation of a challan creates a one-way OUT movement log. Manual inventory adjustments are required for returns.

⚠️ Known Limitations & Incomplete Parts
While the core functionality and strict business rules are implemented, a few areas represent known limitations in the current build:

Frontend Error Boundaries: While the API returns proper RESTful error codes (e.g., 400 for insufficient stock), the frontend currently displays these via standard browser alerts rather than stylized toast notifications.

Pagination UI: The backend API fully supports pagination (?page=1&limit=10), but the frontend data tables currently load all fetched data on a single page without rendering pagination controls.

Password Management: The system securely hashes passwords, but a "Forgot Password / Reset Password" flow via email (e.g., AWS SES or SendGrid) is not yet implemented.

Mobile Responsiveness: The UI is optimized for desktop and tablet displays (standard for admin portals), but complex data tables may not render perfectly on narrow mobile screens.
