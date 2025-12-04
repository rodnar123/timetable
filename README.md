# Unitech Timetable Management System

A comprehensive timetable scheduling and management system built with Next.js 15, TypeScript, and IndexedDB for Papua New Guinea University of Technology (Unitech).

## Features

- **Intelligent Scheduling**: Automated timetable generation with conflict detection
- **Resource Management**: Manage departments, programs, courses, faculty, rooms, and students
- **Conflict Detection**: Real-time validation for time slot, room, and faculty conflicts
- **Multi-Program Support**: Joint sessions and split class scheduling
- **Attendance Tracking**: QR code-based attendance system with real-time scanning
- **Report Generation**: Export timetables to PDF, Excel, or print with advanced filtering
- **Bulk Import**: CSV bulk import for students and other entities
- **Responsive UI**: Modern, mobile-friendly interface with dark mode support

## Getting Started

### Prerequisites

- Node.js 18+ or higher
- pnpm (recommended) or npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd unitechtimetable
```

2. Install dependencies:
```bash
pnpm install
```

3. Run the development server:
```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
pnpm build
pnpm start
```

## Project Structure

```
├── app/                    # Next.js app directory
├── components/            # React components
│   ├── modals/           # Modal dialogs and forms
│   ├── sections/         # Main section components
│   └── common/           # Reusable UI components
├── hooks/                # Custom React hooks
├── services/             # Business logic and data services
├── types/                # TypeScript type definitions
├── utils/                # Utility functions and helpers
├── public/               # Static assets
└── prisma/               # Database schema

```

## Technology Stack

- **Framework**: Next.js 15.4.2 with App Router
- **Language**: TypeScript 5
- **UI**: React 19, Tailwind CSS 4, Framer Motion
- **Database**: IndexedDB (client-side)
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Reports**: jsPDF, XLSX, html2canvas
- **QR Codes**: qrcode, jsQR
- **Testing**: Vitest, Playwright

## Key Features Details

### Conflict Detection
- Room conflicts (same time, day, room)
- Faculty conflicts (same time, day, faculty)
- Course conflicts (same time, day, course, year level)
- Pre-save validation with clear error messages

### Joint Sessions
- Schedule multiple courses together
- Multi-program support with different year levels
- Shared resources (room, faculty)

### Split Classes
- Divide large classes into smaller groups
- Different rooms or faculty for each group
- Automatic student distribution

### Attendance System
- Generate QR codes for time slots
- Scan QR codes for student attendance
- Real-time attendance tracking
- Attendance reports and analytics

### Report Generation
- Filter by programs, courses, faculty, rooms, semesters, year levels, and days
- Export to PDF, Excel, or print
- Professional formatting with institution logo
- Customizable date ranges

## License

Private - Papua New Guinea University of Technology

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
