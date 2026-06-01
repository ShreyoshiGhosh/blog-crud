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
## Email Verification and Password Reset: Future-Ready Architecture

This project includes the backend structure required for email verification and password reset, even though live email sending is not enabled yet.

---

## ✉️ Email Verification & Password Reset Readiness

This project includes the backend structure required for email verification and password reset, even though live email sending is not enabled yet.

### 🛠️ What has already been implemented
The codebase already contains:
* **Database Fields:** Pre-configured fields for verification and reset tokens.
* **Schema Definitions:** Strict payload structures for forgot/reset password requests.
* **CRUD Helper Functions:** Data access methods for storing, looking up, and clearing active tokens.
* **Email Helper:** Fully built module engineered for **Resend** integration.
* **Configurable Frontend URL:** Environment variable routing for verification links.

### 🛑 Why it is not active yet
The only missing piece is a **verified sender domain**. 

The email helper is fully prepared to send verification emails through Resend, but the `from` address must use a live, verified domain. The current placeholder value in use is:

```python
"from": "Your App <no-reply@yourdomain.com>"

## How to Use the Postman API Collection

A Postman collection is included so the reviewer can test the APIs directly without having to manually create each request.

# 📦 API Collections

This directory contains the Postman collections required to test the Blog API application.

## 📋 Collections Overview

| Collection | Purpose |
|------------|---------|
| **Assignment Auth Collection** | JWT-based authentication APIs (Register, Login, Token Validation) |
| **Assignment Post Collection** | CRUD operations for blog posts |
| **Assignment Admin Collection** | Admin-only CRUD and management APIs |

---

## 🚀 Getting Started

### 1. Import Collections
Open **Postman** → **Import** → Select the collection JSON files from this folder.

### 2. Run the Backend

```bash
uvicorn app.main:app --reload
```

Default URL:

```text
http://localhost:8000
```

### 3. Authenticate

1. Open **Assignment Auth Collection**
2. Execute the Login endpoint
3. Copy the returned JWT access token

### 4. Authorize Requests

For protected endpoints:

- Go to the **Authorization** tab
- Select **Bearer Token**
- Paste the JWT token

---

## 🔄 Recommended Testing Flow

```text
Register → Login → Test Post APIs → Test Admin APIs
```

---

> **Note:** Post and Admin endpoints require a valid JWT token. Admin routes additionally require admin privileges.