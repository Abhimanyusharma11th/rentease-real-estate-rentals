# RentEase - Real Estate Rental Marketplace
## B.Tech CSE DBMS Project - Full Stack & Database Setup Guide

RentEase manages the complete rental process between landlords and tenants, strictly implementing 8 core normalized database entities, stored procedures, triggers, views, and ACID transactions.

---

## 1. 8 Core Relational Entities

1. **`LANDLORD`**: Property owners with credentials, contact, and registration date.
2. **`PROPERTY`**: Physical rental properties with location, type, rent, deposit, and status.
3. **`LISTING`**: Public marketplace listing lifecycle with status and expiry dates.
4. **`TENANT`**: Verified prospective and current renters.
5. **`LEASE`**: Formal rental agreements. *Integrity Rule: Only one active lease per property.*
6. **`PAYMENT`**: Complete financial transaction ledger linked to leases.
7. **`LEAD`**: Tenant rental inquiries and viewing requests with landlord approval workflow.
8. **`MAINTENANCE_TICKET`**: Service issues submitted by tenants for leased properties.

---

## 2. Setting Up MySQL in MySQL Workbench

1. Open **MySQL Workbench** and connect to your local MySQL Server (`localhost:3306`, user: `root`).
2. Go to **File -> Open SQL Script...** and select `database/schema.sql`.
3. Click the **Execute (Lightning Bolt)** icon to create the `real_estate_rental_db` database, tables, foreign keys, triggers, views, and stored procedures.
4. Next, open `database/sample_data.sql` and execute it to populate realistic seed data.
5. Verify in MySQL Workbench by running:
   ```sql
   USE real_estate_rental_db;
   SHOW TABLES;
   SELECT * FROM PROPERTY;
   ```
6. Open `database/queries.sql` to test and present Joins, Aggregates, Subqueries, Triggers, Views, and ACID Transactions to your college examiner.

---

## 3. Configuring Environment Variables

Create or update your `.env` file (copy from `.env.example`):

```bash
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_root_password
DB_NAME=real_estate_rental_db
FLASK_PORT=5000
VITE_API_BASE_URL=http://127.0.0.1:5000/api
```

---

## 4. Running the Python Flask Backend

1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Start the Flask server:
   ```bash
   python backend/app.py
   ```
   The API will listen on `http://127.0.0.1:5000`. Test it in your browser:
   `http://127.0.0.1:5000/api/health`

---

## 5. Running the React Frontend

1. In the project root, ensure Node dependencies are installed:
   ```bash
   npm install
   ```
2. Run the Vite development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

---

## 6. Live MySQL vs Interactive College Demo Mode

- **Live Mode**: When Flask & MySQL are running, the application communicates directly with your MySQL database through the REST API.
- **Interactive Simulator**: If MySQL is not running on your presentation machine, RentEase includes an intelligent offline database engine that allows testing all 8 entities, filters, leases, payments, and tickets with zero dead clicks!
- **In-App DBMS Studio**: Explore the live Entity Relationship (ER) Diagram, run SQL queries, view Views & Triggers, and inspect normalization proofs (1NF, 2NF, 3NF) directly in the UI.
