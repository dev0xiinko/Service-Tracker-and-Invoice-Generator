# Xiinko Services

A production-ready SaaS web application for managing clients, services, and invoices. Built with Next.js 14+, Supabase, and Tailwind CSS.

![Next.js](https://img.shields.io/badge/Next.js-14+-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Database-green?style=flat-square&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css)

## Features

### 🔐 Authentication
- Email & password authentication via Supabase
- Protected routes with middleware
- Session persistence

### 👥 Client Management
- Add, edit, and delete clients
- Track client status (active/inactive)
- Store contact info and billing addresses

### 💼 Service Management
- Create service offerings with pricing
- Support for one-time and recurring billing
- Flexible billing intervals (weekly, monthly, quarterly, yearly)

### 📄 Invoice Generation
- Create professional invoices
- Multiple currency support (PHP default)
- Tax and discount calculations
- Service period tracking (date from/to)
- Payment method with bank details
- PDF export with @react-pdf/renderer
- Status tracking (draft, sent, paid, overdue)

### 📊 Dashboard
- Revenue overview (current month)
- Outstanding balance tracking
- Overdue invoices count
- Recent invoices list

### 💳 Payment Methods
- Pre-configured bank details (GoTyme Bank)
- Support for GCash, Maya, and other methods
- Payment recording and history

## Tech Stack

- **Framework:** Next.js 14+ (App Router, Server Components)
- **Language:** TypeScript
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Storage:** Supabase Storage (for PDF files)
- **Styling:** Tailwind CSS + shadcn/ui
- **Forms:** React Hook Form + Zod validation
- **PDF Generation:** @react-pdf/renderer
- **Icons:** Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone git@github.com:dev0xiinko/Service-Tracker-and-Invoice-Generator.git
   cd Service-Tracker-and-Invoice-Generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Set up Supabase database**
   
   Run the SQL migrations in your Supabase SQL Editor (in order):
   - `supabase/migrations/00001_create_tables.sql`
   - `supabase/migrations/00002_rls_policies.sql`
   - `supabase/migrations/00003_storage_bucket.sql`
   - `supabase/migrations/00004_invoice_enhancements.sql`
   - `supabase/migrations/00005_payment_method_field.sql`

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Database Schema

### Tables

| Table | Description |
|-------|-------------|
| `clients` | Client information and contact details |
| `services` | Service offerings and pricing |
| `invoices` | Invoice records with totals and status |
| `invoice_items` | Line items for each invoice |
| `payments` | Payment records for invoices |

### Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Storage bucket policies for PDF files

## Project Structure

```
src/
├── app/
│   ├── (auth)/login/        # Login page
│   ├── (dashboard)/         # Protected dashboard routes
│   │   ├── clients/         # Client CRUD
│   │   ├── services/        # Service CRUD
│   │   ├── invoices/        # Invoice management
│   │   └── settings/        # User settings
│   └── auth/callback/       # Auth callback route
├── actions/                 # Server actions
├── components/
│   ├── layout/              # Sidebar, Header
│   ├── invoices/            # PDF generation
│   └── ui/                  # shadcn/ui components
├── lib/
│   └── supabase/            # Supabase client setup
└── types/                   # TypeScript definitions
```

## License

MIT License

## Author

**Xiinko** - [GitHub](https://github.com/dev0xiinko)
