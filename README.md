# 📝 Blog & Content Management System

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
</p>

<p align="center">
  <strong>A full-stack REST API project built with FastAPI and React to demonstrate secure authentication, role-based authorization, and content management workflows.</strong>
</p>

---

## 🗺️ Table of Contents

- [Project Overview](#-project-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Folder Structure](#-folder-structure)
- [Email Verification and Password Reset Readiness](#-email-verification-and-password-reset-readiness)
- [How to Use the Postman API Collection](#-how-to-use-the-postman-api-collection)

---

## 🌟 Project Overview

This application is a blog/content management system where users can:
- **Register and log in** securely
- **Create, edit, and delete** their own posts
- **View posts** on a protected dashboard
- **Access admin-only pages** if they have the `admin` role
- **Interact with the backend** through a React frontend

The backend exposes a REST API and the frontend is a lightweight UI used to test and demonstrate the API workflows.

---

## ⚙️ Features

<table width="100%">
  <tr>
    <td width="33.3%" valign="top">
      <h3>🖥️ Backend</h3>
      <ul>
        <li>User registration and login</li>
        <li>Password hashing</li>
        <li>JWT-based authentication using HTTP-only cookies</li>
        <li>Role-based access control</li>
        <li>CRUD endpoints for blog posts</li>
        <li>Admin-only endpoints for users and posts</li>
        <li>Input validation with Pydantic</li>
        <li>SQLAlchemy ORM-based database access</li>
        <li>Built-in Swagger docs via FastAPI</li>
        <li>Health check endpoint</li>
      </ul>
    </td>
    <td width="33.3%" valign="top">
      <h3>🎨 Frontend</h3>
      <ul>
        <li>Register page</li>
        <li>Login page</li>
        <li>Protected dashboard</li>
        <li>Protected admin dashboard</li>
        <li>Create, edit, and delete post actions</li>
        <li>Error and success message handling</li>
        <li>Session-aware routing</li>
      </ul>
    </td>
    <td width="33.3%" valign="top">
      <h3>🔒 Security</h3>
      <ul>
        <li>Passwords are hashed before storage</li>
        <li>JWT tokens are stored in HTTP-only cookies</li>
        <li>Protected routes for authenticated users</li>
        <li>Admin-only access control</li>
        <li>ORM-based queries instead of raw SQL concatenation</li>
        <li>Validation on request payloads</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🛠️ Tech Stack

- **Backend:** FastAPI, SQLAlchemy, Pydantic, JWT authentication, PostgreSQL-compatible schema, CORS middleware
- **Frontend:** React, React Router, Axios, Vite, Tailwind CSS
- **Tools:** Swagger UI, Postman, Resend integration scaffold for future email verification

---

## 🏗️ Architecture

The project is split into two main parts:
- `backend/` contains the FastAPI application
- `frontend/` contains the React application

The frontend communicates with the backend via HTTP requests:
- Backend Server API Layer: <kbd>http://localhost:8000</kbd>
- Frontend Local Development: <kbd>http://localhost:5173</kbd>

Authentication is **https cookie-based**, so the frontend automatically sends credentials securely with cross-origin API requests.

---

## 📂 Folder Structure

```bash
Assignment/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── dependencies.py
│   │   │   ├── email.py
│   │   │   ├── hashing.py
│   │   │   └── token.py
│   │   ├── crud/
│   │   │   ├── post.py
│   │   │   └── user.py
│   │   ├── db/
│   │   │   ├── base.py
│   │   │   └── session.py
│   │   ├── models/
│   │   │   ├── post.py
│   │   │   └── user.py
│   │   ├── routers/
│   │   │   ├── admin.py
│   │   │   ├── auth.py
│   │   │   └── post.py
│   │   ├── schemas/
│   │   │   ├── post.py
│   │   │   └── user.py
│   │   └── main.py
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── pages/
│   │   │   ├── Admin.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   └── App.jsx
│   ├── package.json
│   └── README.md
├── API COLLECTION/
│   └── assignment_posts.postman_collection.json
└── .gitignore

```


## ✉️ Email Verification & Password Reset Readiness

<p align="center">
  <strong>
    The backend has been prepared for Email Verification and Password Reset workflows, although live email delivery is not currently enabled.
  </strong>
</p>

### ✅ What's Already Implemented

- Database fields for verification and reset tokens
- Request schemas for forgot-password and reset-password flows
- Token generation, lookup, and cleanup utilities
- Frontend URL configuration for email links
- Email service module prepared for Resend integration
- Infrastructure required for verification and recovery workflows

### ⚠️ Why It's Not Active Yet

- Email providers require a verified sender domain
- The project currently uses a placeholder sender address
- Without a verified domain, outgoing emails cannot be delivered

```python
"from": "Your App <no-reply@yourdomain.com>"
```

### 🚀 Activation Requirements

1. Verify a custom domain with Resend
2. Configure the Resend API key
3. Replace the placeholder sender address

> No additional database changes, schema updates, or business logic modifications are required.

### 📌 Current Status

<table width="100%">
<tr>
<th align="left">Component</th>
<th align="center">Status</th>
</tr>

<tr>
<td>Email Verification Infrastructure</td>
<td align="center">✅ Ready</td>
</tr>

<tr>
<td>Password Reset Infrastructure</td>
<td align="center">✅ Ready</td>
</tr>

<tr>
<td>Database & Schema Support</td>
<td align="center">✅ Ready</td>
</tr>

<tr>
<td>Token Management Logic</td>
<td align="center">✅ Ready</td>
</tr>

<tr>
<td>Resend Integration Layer</td>
<td align="center">✅ Ready</td>
</tr>

<tr>
<td>Verified Sender Domain</td>
<td align="center">⏳ Pending</td>
</tr>

<tr>
<td>Live Email Delivery</td>
<td align="center">⏳ Pending</td>
</tr>

</table>

---


## 📦 API Collections

<p align="center">
  <strong>Ready-to-use Postman collections are included for quick API testing and evaluation.</strong>
</p>

<br>

<table width="100%">
<tr>
<th width="35%">Collection File</th>
<th>Purpose</th>
</tr>

<tr>
<td>🔐 <strong>assignment</strong></td>
<td>Authentication APIs including User Registration, Login, JWT Generation and Token Validation.</td>
</tr>

<tr>
<td>📝 <strong>assignment posts</strong></td>
<td>CRUD operations for blog posts including creation, retrieval, updates and deletion.</td>
</tr>

<tr>
<td>👑 <strong>admin</strong></td>
<td>Admin-only CRUD operations and privileged management endpoints.</td>
</tr>

</table>

<br>

### 🚀 Using the Collections

1. Open **Postman**
2. Click **Import**
3. Select the collection files from the `API COLLECTION` directory
4. Start the backend server
5. Use the collections in the recommended order below

### 🔄 Recommended Testing Workflow

<p align="center">

<strong>
Register User
&nbsp; → &nbsp;
Login User
&nbsp; → &nbsp;
Copy JWT Token
&nbsp; → &nbsp;
Test Post APIs
&nbsp; → &nbsp;
Test Admin APIs
</strong>

</p>



> **Note:** Both the Post and Admin collections contain protected endpoints and require a valid JWT token. Administrative endpoints additionally require a user account with admin privileges.

<p align="center">
  <em>Import, authenticate, and begin testing immediately.</em>
</p>

---