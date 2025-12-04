import { TimeSlot, Department, Program, Course, Faculty, Room } from '@/types/database';
import { ReportConfig } from '@/components/modals/GenerateTimetableModal';

interface TimetableData {
  departments: Department[];
  programs: Program[];
  courses: Course[];
  faculty: Faculty[];
  rooms: Room[];
  timeSlots: TimeSlot[];
}

// Days of the week mapping
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/**
 * Generate a timetable report based on the provided configuration
 */
export async function generateTimetableReport(
  config: ReportConfig,
  data: TimetableData
): Promise<void> {
  // Filter time slots based on configuration
  const filteredSlots = filterTimeSlots(config, data.timeSlots);

  if (filteredSlots.length === 0) {
    alert('No time slots match the selected filters. Please adjust your filters.');
    return;
  }

  // Use absolute logo URL
  const logoUrl = `${window.location.origin}/images/logo.jpeg`;

  // Format data based on report type
  const reportData = formatReportData(config, filteredSlots, data);

  // Generate output based on format
  switch (config.format) {
    case 'pdf':
      await generatePDF(reportData, config, logoUrl);
      break;
    case 'excel':
      await generateExcel(reportData, config);
      break;
    case 'print':
      await generatePrintPreview(reportData, config, logoUrl);
      break;
  }
}

/**
 * Filter time slots based on report configuration
 */
function filterTimeSlots(config: ReportConfig, timeSlots: TimeSlot[]): TimeSlot[] {
  return timeSlots.filter(slot => {
    // Academic year filter
    if (config.academicYears.length > 0 && !config.academicYears.includes(slot.academicYear)) {
      return false;
    }

    // Semester filter
    if (config.semesters.length > 0 && !config.semesters.includes(slot.semester)) {
      return false;
    }

    // Department filter
    if (config.departments.length > 0 && !config.departments.includes(slot.departmentId)) {
      return false;
    }

    // Program filter (need to get program from course)
    if (config.programs.length > 0) {
      // This would need to be enhanced with course-program mapping
      // For now, skip if programs are filtered
    }

    // Course filter
    if (config.courses.length > 0 && !config.courses.includes(slot.courseId)) {
      return false;
    }

    // Faculty filter
    if (config.faculty.length > 0 && !config.faculty.includes(slot.facultyId)) {
      return false;
    }

    // Room filter
    if (config.rooms.length > 0 && !config.rooms.includes(slot.roomId)) {
      return false;
    }

    // Year level filter
    if (config.yearLevels.length > 0 && !config.yearLevels.includes(slot.yearLevel)) {
      return false;
    }

    // Lab filter
    if (!config.includeLabs && slot.type === 'Lab') {
      return false;
    }

    return true;
  });
}

/**
 * Format report data based on report type
 */
function formatReportData(
  config: ReportConfig,
  slots: TimeSlot[],
  data: TimetableData
): any {
  // Group by day if configured
  if (config.groupByDay) {
    const groupedByDay: Record<string, TimeSlot[]> = {};
    
    slots.forEach(slot => {
      const day = DAYS[slot.dayOfWeek - 1] || 'Unknown';
      if (!groupedByDay[day]) {
        groupedByDay[day] = [];
      }
      groupedByDay[day].push(slot);
    });

    // Sort each day's slots by start time
    Object.keys(groupedByDay).forEach(day => {
      groupedByDay[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });

    return { groupedByDay, data };
  }

  // Default: return sorted by day and time
  const sortedSlots = [...slots].sort((a, b) => {
    if (a.dayOfWeek !== b.dayOfWeek) {
      return a.dayOfWeek - b.dayOfWeek;
    }
    return a.startTime.localeCompare(b.startTime);
  });

  return { slots: sortedSlots, data };
}

/**
 * Generate PDF report
 */
async function generatePDF(reportData: any, config: ReportConfig, logoUrl: string): Promise<void> {
  // Create HTML content for PDF
  const htmlContent = generateHTMLContent(reportData, config, logoUrl);

  // Create a hidden iframe for printing
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    alert('Failed to generate PDF. Please try again.');
    return;
  }

  doc.open();
  doc.write(htmlContent);
  doc.close();

  // Wait for images to load before printing
  const img = doc.querySelector('img');
  if (img) {
    img.onload = () => {
      // Trigger print dialog after image loads
      setTimeout(() => {
        iframe.contentWindow?.print();
      }, 500);
    };
    // If image fails to load or is already cached, print anyway
    img.onerror = () => {
      setTimeout(() => {
        iframe.contentWindow?.print();
      }, 500);
    };
    // Fallback if image is already loaded
    if (img.complete) {
      setTimeout(() => {
        iframe.contentWindow?.print();
      }, 500);
    }
  } else {
    // No image found, print immediately
    iframe.contentWindow?.print();
  }

  // Clean up after a longer delay to allow printing
  setTimeout(() => {
    document.body.removeChild(iframe);
  }, 3000);
}

/**
 * Generate Excel report (using CSV export for simplicity)
 */
async function generateExcel(reportData: any, config: ReportConfig): Promise<void> {
  const { slots, data, groupedByDay } = reportData;
  const slotsToExport = slots || Object.values(groupedByDay || {}).flat();

  // Create CSV content
  let csvContent = 'Day,Time,Course Code,Course Name,Type,Faculty,Room,Year Level\n';

  slotsToExport.forEach((slot: TimeSlot) => {
    const course = data.courses.find((c: Course) => c.id === slot.courseId);
    const faculty = data.faculty.find((f: Faculty) => f.id === slot.facultyId);
    const room = data.rooms.find((r: Room) => r.id === slot.roomId);
    const day = DAYS[slot.dayOfWeek - 1] || 'Unknown';

    csvContent += `${day},"${slot.startTime} - ${slot.endTime}","${course?.code || 'N/A'}","${course?.name || 'N/A'}",${slot.type},"${faculty?.firstName || ''} ${faculty?.lastName || 'N/A'}","${room?.code || 'N/A'}",Year ${slot.yearLevel}\n`;
  });

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `timetable_report_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

/**
 * Generate print preview
 */
async function generatePrintPreview(reportData: any, config: ReportConfig, logoUrl: string): Promise<void> {
  // Create HTML content
  const htmlContent = generateHTMLContent(reportData, config, logoUrl);

  // Open in new window
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to view the print preview.');
    return;
  }

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  
  // Wait for images to load
  printWindow.addEventListener('load', () => {
    // Images loaded, ready to print
  });
}

/**
 * Generate HTML content for report
 */
function generateHTMLContent(reportData: any, config: ReportConfig, logoUrl: string): string {
  const { slots, data, groupedByDay } = reportData;

  // Get filter details for display
  const getFilterDetails = () => {
    const details = [];
    
    if (config.academicYears.length > 0) {
      details.push(`Year: ${config.academicYears.join(', ')}`);
    }
    if (config.semesters.length > 0) {
      details.push(`Semester: ${config.semesters.join(', ')}`);
    }
    if (config.departments.length > 0) {
      const depts = config.departments.map(id => data.departments.find((d: Department) => d.id === id)?.name || id);
      details.push(`Department: ${depts.join(', ')}`);
    }
    if (config.programs.length > 0) {
      const progs = config.programs.map(id => data.programs.find((p: Program) => p.id === id)?.name || id);
      details.push(`Program: ${progs.join(', ')}`);
    }
    if (config.courses.length > 0) {
      const crses = config.courses.map(id => data.courses.find((c: Course) => c.id === id)?.code || id);
      details.push(`Course: ${crses.join(', ')}`);
    }
    if (config.rooms.length > 0) {
      const rms = config.rooms.map(id => data.rooms.find((r: Room) => r.id === id)?.code || id);
      details.push(`Room: ${rms.join(', ')}`);
    }
    if (config.faculty.length > 0) {
      const facs = config.faculty.map(id => {
        const fac = data.faculty.find((f: Faculty) => f.id === id);
        return fac ? `${fac.firstName} ${fac.lastName}` : id;
      });
      details.push(`Faculty: ${facs.join(', ')}`);
    }
    
    return details.length > 0 ? details.join(' | ') : 'All';
  };

  let content = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>PNG Unitech School of Business - Timetable Report</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px;
          color: #333;
        }
        .logo-header {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 20px;
          padding: 20px;
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
          color: white;
          border-radius: 10px;
        }
        .logo-header img {
          width: 80px;
          height: 80px;
          object-fit: contain;
          background: white;
          padding: 5px;
          border-radius: 8px;
        }
        .logo-header-text h1 {
          margin: 0;
          font-size: 24px;
          color: white;
          border: none;
          padding: 0;
        }
        .logo-header-text p {
          margin: 5px 0 0 0;
          font-size: 14px;
          color: #d1fae5;
        }
        h1 {
          color: #059669;
          border-bottom: 3px solid #059669;
          padding-bottom: 10px;
        }
        h2 {
          color: #047857;
          margin-top: 30px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          page-break-inside: auto;
        }
        tr {
          page-break-inside: avoid;
          page-break-after: auto;
        }
        th {
          background-color: #059669;
          color: white;
          padding: 12px;
          text-align: left;
          font-weight: bold;
        }
        td {
          padding: 10px;
          border-bottom: 1px solid #ddd;
        }
        tr:hover {
          background-color: #f3f4f6;
        }
        tr:nth-child(even) {
          background-color: #f9fafb;
        }
        .header-info {
          margin-bottom: 20px;
          padding: 15px;
          background-color: #ecfdf5;
          border-left: 4px solid #059669;
        }
        .filter-info {
          margin-bottom: 20px;
          padding: 12px;
          background-color: #fef3c7;
          border-left: 4px solid #f59e0b;
          font-size: 14px;
        }
        .day-header {
          background-color: #d1fae5;
          padding: 10px;
          margin-top: 20px;
          font-weight: bold;
          color: #047857;
        }
        .total-count {
          margin-top: 20px;
          padding: 10px;
          background-color: #e0f2fe;
          border-left: 4px solid #0284c7;
          font-weight: bold;
        }
        @media print {
          button { display: none; }
          body { margin: 0; }
        }
      </style>
    </head>
    <body>
      <div class="logo-header">
        <img src="${logoUrl}" alt="PNG Unitech Logo" />
        <div class="logo-header-text">
          <h1>Papua New Guinea University of Technology</h1>
          <p>PNG Unitech Centralized Timetable</p>
          <p style="font-size: 12px; margin-top: 3px;">Generated: ${new Date().toLocaleString()}</p>
        </div>
      </div>
      <div class="filter-info">
        <strong>Filters Applied:</strong> ${getFilterDetails()}
      </div>
  `;

  const totalSlots = slots ? slots.length : Object.values(groupedByDay || {}).flat().length;

  if (groupedByDay) {
    // Group by day format
    Object.entries(groupedByDay).forEach(([day, daySlots]: [string, any]) => {
      content += `<div class="day-header">${day} (${daySlots.length} sessions)</div>`;
      content += generateTableHTML(daySlots as TimeSlot[], data);
    });
  } else {
    // Single table format
    content += generateTableHTML(slots, data);
  }

  content += `
      <div class="total-count">
        Total Sessions: ${totalSlots}
      </div>
    </body>
    </html>
  `;

  return content;
}

/**
 * Generate table HTML for time slots
 */
function generateTableHTML(slots: TimeSlot[], data: TimetableData): string {
  if (!slots || slots.length === 0) {
    return '<p style="padding: 20px; text-align: center; color: #666;">No sessions found for this selection.</p>';
  }

  let html = `
    <table>
      <thead>
        <tr>
          <th>Day</th>
          <th>Time</th>
          <th>Course</th>
          <th>Type</th>
          <th>Faculty</th>
          <th>Room</th>
          <th>Year</th>
        </tr>
      </thead>
      <tbody>
  `;

  slots.forEach(slot => {
    const course = data.courses.find((c: Course) => c.id === slot.courseId);
    const faculty = data.faculty.find((f: Faculty) => f.id === slot.facultyId);
    const room = data.rooms.find((r: Room) => r.id === slot.roomId);
    const day = DAYS[slot.dayOfWeek - 1] || 'Unknown';

    html += `
      <tr>
        <td><strong>${day}</strong></td>
        <td>${slot.startTime} - ${slot.endTime}</td>
        <td><strong>${course?.code || 'N/A'}</strong><br/><small>${course?.name || 'N/A'}</small></td>
        <td><span style="background: #e0f2fe; padding: 4px 8px; border-radius: 4px; font-size: 12px;">${slot.type}</span></td>
        <td>${faculty?.firstName || ''} ${faculty?.lastName || 'N/A'}</td>
        <td>${room?.code || 'N/A'}</td>
        <td>Year ${slot.yearLevel}</td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;

  return html;
}
