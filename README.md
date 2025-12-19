# Equipment Tracker

A modern single-page application for tracking and managing equipment inventory. Built with React, TypeScript, Tailwind CSS, shadcn/ui, and Supabase.

## Features

- ✅ **View Equipment** - Display all equipment in a sortable, filterable data table
- ✅ **Add Equipment** - Add new equipment with form validation
- ✅ **Edit Equipment** - Update existing equipment details
- ✅ **Delete Equipment** - Remove equipment with confirmation dialog
- ✅ **Search** - Search equipment by name
- ✅ **Filter** - Filter by equipment type and status
- ✅ **Sort** - Click column headers to sort ascending/descending
- ✅ **Pagination** - Server-side pagination with page navigation
- ✅ **Responsive** - Mobile-friendly design

## Tech Stack

### Frontend
- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS v4** - Styling
- **shadcn/ui** - UI component library
- **TanStack Table** - Data table with sorting/pagination
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **date-fns** - Date formatting

### Backend/Database
- **Supabase** - PostgreSQL database with REST API

## Prerequisites

- Node.js 18+ 
- npm or yarn
- A Supabase account (free tier works)

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd eqipment_tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Run the SQL from `supabase/schema.sql` to create the table and seed data:

```sql
-- Creates the equipment table with proper constraints
-- Enables Row Level Security
-- Inserts sample data
```

4. Get your API credentials from **Project Settings > API**

### 4. Configure environment variables

Copy the example environment file and add your Supabase credentials:

```bash
cp .env.example .env
```

Edit `.env` with your Supabase URL and anon key:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
eqipment_tracker/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── columns.tsx      # Table column definitions
│   │   ├── DataTable.tsx    # Reusable data table component
│   │   ├── EquipmentForm.tsx # Add/Edit form component
│   │   └── FilterBar.tsx    # Search and filter controls
│   ├── lib/
│   │   ├── api.ts           # Supabase API functions
│   │   ├── supabase.ts      # Supabase client
│   │   └── utils.ts         # Utility functions
│   ├── types/
│   │   └── equipment.ts     # TypeScript types
│   ├── App.tsx              # Main application component
│   ├── App.css              # App-specific styles
│   ├── index.css            # Global styles & theme
│   └── main.tsx             # App entry point
├── supabase/
│   └── schema.sql           # Database schema and seed data
├── .env.example             # Environment variables template
└── package.json
```

## Equipment Data Model

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Unique identifier (auto-generated) |
| name | Text | Equipment name |
| type | Enum | Machine, Vessel, Tank, or Mixer |
| status | Enum | Active, Inactive, or Under Maintenance |
| last_cleaned_date | Date | Last cleaning date |
| created_at | Timestamp | Record creation time |

## API Endpoints (via Supabase)

The app uses Supabase's auto-generated REST API:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /rest/v1/equipment | Get all equipment (with filters) |
| POST | /rest/v1/equipment | Create new equipment |
| PATCH | /rest/v1/equipment?id=eq.{id} | Update equipment |
| DELETE | /rest/v1/equipment?id=eq.{id} | Delete equipment |

## Assumptions Made

1. **No Authentication** - For simplicity, the app uses Supabase's anon key with permissive RLS policies. In production, you'd add proper authentication.

2. **Single User** - The app assumes a single user environment without user-specific data isolation.

3. **Date Handling** - Dates are stored as `DATE` type in Supabase and handled as ISO strings in the frontend.

4. **Pagination** - Default page size is 10 items. This can be adjusted in the API calls.

## What I Would Improve With More Time

1. **Authentication** - Add Supabase Auth for user login/registration
2. **User-specific Data** - Associate equipment with user accounts
3. **Optimistic Updates** - Update UI immediately before API confirmation
4. **Bulk Operations** - Select and delete/update multiple items
5. **Export** - Export data to CSV/Excel
6. **Dark Mode Toggle** - Add a theme switcher
7. **Error Boundaries** - Better error handling with React error boundaries
8. **Loading Skeletons** - Skeleton loaders for better perceived performance
9. **Unit Tests** - Add Jest/Vitest tests for components and API
10. **E2E Tests** - Playwright tests for critical user flows
11. **Deployment** - Set up CI/CD with Vercel/Netlify

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## License

MIT

