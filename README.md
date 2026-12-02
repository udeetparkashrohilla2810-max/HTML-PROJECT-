# 🔧 FixIt India — Role-Based Appliance Repair Management System

A responsive, user-friendly web application built with **HTML5, CSS3, and Vanilla JavaScript** to centralize appliance repair bookings, technician workflows, status tracking, and billing in **Indian Rupees (₹)**.

---

## 🎯 Problem Statement & Issues Solved

Managing home appliance repairs across customers, technicians, and service managers often leads to miscommunication, lost service tickets, and delayed payments. **FixIt India** solves these core operational challenges:

1. **Fragmented Records & Unclear Roles:** Implemented **Role-Based Access Control (RBAC)** with separate dashboards and permissions for **Customers**, **Technicians**, and **Admins**.
2. **Manual Status Follow-Ups:** Built a structured repair lifecycle (`Pending` → `Assigned` → `In Progress` → `Completed`) with real-time toast notifications and instant search/status filtering.
3. **Inaccurate Service Locations:** Integrated **Google Maps API** so customers can pin their exact service address on a map and technicians can open turn-by-turn navigation in one click.
4. **Delayed Billing & Currency Localization:** Localized pricing in **INR (₹)** with automatic service cost estimation and integrated **Razorpay Payment Gateway** for seamless post-repair payments.
5. **Lack of Reporting:** Added live KPI summary cards (Total, Active, Completed, and Revenue in ₹) along with one-click **CSV Report Export**.

---

## ✨ Key Features

- **Authentication & Demo Mode:** User registration/login with instant one-click demo logins for Admin, Technician, and Customer roles.
- **Full CRUD Operations:** Create, view, edit, assign, and cancel repair requests persisted via `localStorage`.
- **Smart Search & Filter:** Filter tickets by status or search by Ticket ID, appliance type, customer name, or city.
- **Google Maps Integration:** Interactive map pin-dropping and direct Google Maps address links.
- **Razorpay Checkout (INR):** Supports live Razorpay test keys with a built-in interactive checkout fallback for instant testing.
- **Responsive Design:** Clean, mobile-friendly UI that works smoothly across desktop, tablet, and mobile screens.

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (Custom Properties, Flexbox, CSS Grid), Vanilla JavaScript (ES6+)
- **APIs & Integrations:** Google Maps JavaScript API, Razorpay Checkout API
- **Storage:** Browser `localStorage`

---

## 🚀 How to Run Locally

1. Clone this repository:
   ```bash
   git clone https://github.com
   ```
2. Open the project folder and double-click `index.html` to launch it in any web browser.
3. *(Optional)* Add your **Google Maps API Key** in `index.html` and your **Razorpay Test Key ID** in `app.js` to enable live map tiles and gateway widgets.

---

## 🔑 Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@fixit.in` | `1234` |
| **Technician** | `tech@fixit.in` | `1234` |
| **Customer** | `user@fixit.in` | `1234` |
