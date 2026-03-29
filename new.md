 
# 🧾 **Complete API Notes (Laravel Dynamic Backend)**

---

## ⚙️ **Overview**

This backend is built with **Laravel**, designed for **dynamic table operations**.
You can perform CRUD operations (Create, Read, Update, Delete) on **any database table** by passing the table name in the route.

Base URL:

```
https://backend.braktt.com/api/{table_name}/{apiname}
```

---

## 🔐 **Auth Routes (AuthController)**

| Route              | Method | Description                        |
| ------------------ | ------ | ---------------------------------- |
| `/loginuser`       | POST   | User login                         |
| `/registeruser`    | POST   | Register a new user                |
| `/sendresetlink`   | POST   | Send password reset link via email |
| `/resetpassword`   | POST   | Reset password using token         |
| `/sendemailotp`    | POST   | Send OTP to email for verification |
| `/sendmobileotp`   | POST   | Send OTP to mobile number          |
| `/verifyemailotp`  | POST   | Verify email OTP                   |
| `/verifymobileotp` | POST   | Verify mobile OTP                  |

---

## 🧠 **Dynamic CRUD Routes (DynamicController)**

All these routes work dynamically using the `{table_name}` parameter.

---

### 🔹 1. **Fetch All Data**

```
GET /{table_name}/getAllData
```

Fetches all records from the specified table.

---

### 🔹 2. **Fetch Partial Data**

```
POST /{table_name}/getPartialData
```

**Body Example:**

```json
{
  "fields": ["banner", "id"],
  "conditions": [
    {"condition":"id", "value":"2", "type":"equal"}
  ]
}
```

→ Returns only selected fields with filters.

---

### 🔹 3. **Fetch Specific Record (by ID)**

```
GET /{table_name}/getSpecificData/{data_id}
```

Fetches a single record based on ID.

---

### 🔹 4. **Fetch Specific Partial Record**

```
POST /{table_name}/getSpecificPartialData/{data_id}
```

**Body Example:**

```json
{
  "fields": ["id", "banner"]
}
```

→ Returns only specific fields of that record.

---

### 🔹 5. **Create Single Record**

```
POST /{table_name}/createData
```

**Body Example:**

```json
{
  "fields": ["banner", "link", "created_at"],
  "inserts": {"banner":"765", "link":"12121", "created_at":"92"}
}
```

---

### 🔹 6. **Create Multiple Records**

```
POST /{table_name}/createMultipleData
```

**Body Example:**

```json
{
  "fields": ["banner", "link", "created_at"],
  "inserts": [
    {"banner":"765", "link":"12121", "created_at":"92"},
    {"banner":"111", "link":"2222", "created_at":"93"}
  ]
}
```

---

### 🔹 7. **Update Data (Multiple)**

```
POST /{table_name}/updateData
```

**Body Example:**

```json
{
  "fields": ["banner", "link"],
  "conditions": [
    {"condition":"created_at", "value":"92", "type":"equal"}
  ],
  "updates": {"link":"122", "banner":"234"}
}
```

---

### 🔹 8. **Update Specific Record**

```
POST /{table_name}/updateSpecificData/{data_id}
```

**Body Example:**

```json
{
  "updates": {"link":"abc", "banner":"xyz"}
}
```

---

 

```
POST /{table_name}/deleteData
```

**Body Example:**

```json
{
  "conditions": [
    {"condition":"status", "value":"inactive", "type":"equal"}
  ]
}
```

---

 
## 🕓 **Common Database Fields**

| Field        | Description               |
| ------------ | ------------------------- |
| `id`         | Primary key               |
| `created_at` | Record creation timestamp |
| `updated_at` | Last update timestamp     |

---

## 💡 **Key Highlights**

 Universal CRUD system (no need for separate controllers per table)
 Uses `{table_name}` parameter dynamically
 Works for all tables in database
 Reduces backend code duplication
 Ideal for admin dashboards, CMS panels, or dynamic data systems

---


 