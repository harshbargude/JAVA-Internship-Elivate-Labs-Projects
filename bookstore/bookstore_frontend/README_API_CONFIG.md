# API Configuration Guide

## Overview
This project now uses a centralized API configuration system to manage all backend endpoints.

## Configuration File
The main configuration is located at `src/config/api.ts`

## How to Change Backend URL

### Option 1: Direct Edit (Recommended for development)
Edit `src/config/api.ts` and change the `API_BASE_URL` constant:

```typescript
export const API_BASE_URL = 'http://localhost:8080'; // Change this value
```

### Option 2: Environment Variables (Recommended for production)
1. Create a `.env` file in your project root
2. Add the following line:
   ```
   REACT_APP_API_BASE_URL=http://localhost:8080
   ```
3. Update the config file to use environment variables:
   ```typescript
   export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';
   ```

## Current API Endpoints

### Authentication
- **Login**: `POST /api/auth/login`
- **Register**: `POST /api/auth/register`

### Books
- **Get All Books**: `GET /api/books`
- **Get Book by ID**: `GET /api/books/{id}`
- **Create Book**: `POST /api/books`
- **Update Book**: `PUT /api/books/{id}`
- **Delete Book**: `DELETE /api/books/{id}`
- **Paginated Books**: `GET /api/books?page={page}&size={size}`

## Benefits of This Approach

1. **Centralized Management**: All API endpoints are defined in one place
2. **Easy Deployment**: Change backend URL once for all environments
3. **Type Safety**: TypeScript support for all endpoints
4. **Maintainability**: Easy to update and modify API structure
5. **Consistency**: All components use the same endpoint definitions

## Usage in Components

```typescript
import { API_ENDPOINTS } from "../config/api";

// Instead of hardcoded URLs:
// axios.get("http://localhost:8080/api/books")

// Use the config:
axios.get(API_ENDPOINTS.BOOKS.BASE)
```

## Deployment Checklist

- [ ] Update `API_BASE_URL` in `src/config/api.ts`
- [ ] Or set `REACT_APP_API_BASE_URL` environment variable
- [ ] Test all API endpoints
- [ ] Verify authentication still works
- [ ] Check admin dashboard functionality 