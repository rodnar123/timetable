// services/timetableGenerator.ts
// Standard Timetable Generation Algorithm with Constraint Satisfaction

import { 
  TimeSlot, 
  Course, 
  Faculty, 
  Room, 
  Program, 
  LessonType,
  RoomType,
  Student
} from '@/types/database';
import { TimetableDB } from './database';

interface TimeSlotTemplate {
  courseId: string;
  facultyId: string;
  roomId: string;
  departmentId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  yearLevel: number;
  type: LessonType;
  sessionNumber: number; // Track which session this is for the course
}

interface GenerationConstraints {
  minSessionsPerCourse: number; // Minimum sessions per week per course
  maxSessionsPerDay: number; // Maximum sessions per day
  maxDailyHoursPerFaculty: number;
  maxDailyHoursPerStudent: number;
  preferredTimePeriods: string[]; // e.g., ['08:00', '10:00', '13:00', '15:00']
  sessionDuration: number; // Duration in hours
  breakBetweenSessions: number; // Minimum break in hours
  daysOfWeek: number[]; // e.g., [1, 2, 3, 4, 5] for Mon-Fri
  includeLabSessions: boolean;
  respectFacultyPreferences: boolean;
  allowBackToBack: boolean;
}

export interface GenerationFilters {
  departments?: string[];
  programs?: string[];
  yearLevels?: number[];
}

interface GenerationResult {
  slots: TimeSlot[];
  unscheduledCourses: Course[];
  warnings: string[];
  statistics: {
    totalSlots: number;
    coursesCovered: number;
    coursesNotCovered: number;
    utilizationRate: number;
  };
}

export class TimetableGenerator {
  private db: TimetableDB;
  private constraints: GenerationConstraints;
  private scheduledSlots: Map<string, TimeSlotTemplate[]>; // Key: "day-time-roomId" or "day-time-facultyId"
  private courseSessionCount: Map<string, number>; // Track how many sessions scheduled per course

  constructor(db: TimetableDB, constraints?: Partial<GenerationConstraints>) {
    this.db = db;
    this.constraints = {
      minSessionsPerCourse: 3, // PNG Unitech standard: 3 sessions/week
      maxSessionsPerDay: 4,
      maxDailyHoursPerFaculty: 6,
      maxDailyHoursPerStudent: 8,
      preferredTimePeriods: ['08:00', '10:00', '13:00', '15:00'],
      sessionDuration: 2, // 2 hours per session
      breakBetweenSessions: 0, // Allow back-to-back by default
      daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
      includeLabSessions: true,
      respectFacultyPreferences: true,
      allowBackToBack: true,
      ...constraints
    };
    this.scheduledSlots = new Map();
    this.courseSessionCount = new Map();
  }

  /**
   * Main generation method - generates complete timetable
   */
  async generate(
    courses: Course[],
    faculty: Faculty[],
    rooms: Room[],
    students: Student[],
    programs: Program[],
    selectedYear: string,
    selectedSemester: number,
    filters?: GenerationFilters
  ): Promise<GenerationResult> {
    const warnings: string[] = [];
    const unscheduledCourses: Course[] = [];
    const newSlots: TimeSlotTemplate[] = [];

    // Reset tracking
    this.scheduledSlots.clear();
    this.courseSessionCount.clear();

    // Filter active resources
    const availableRooms = rooms.filter(r => r.available);
    let activeCourses = courses.filter(c => c.semester === selectedSemester);
    
    // Apply filters
    if (filters) {
      if (filters.departments && filters.departments.length > 0) {
        activeCourses = activeCourses.filter(c => filters.departments!.includes(c.departmentId));
      }
      if (filters.programs && filters.programs.length > 0) {
        activeCourses = activeCourses.filter(c => filters.programs!.includes(c.programId));
      }
      if (filters.yearLevels && filters.yearLevels.length > 0) {
        activeCourses = activeCourses.filter(c => filters.yearLevels!.includes(c.yearLevel));
      }
    }
    
    if (availableRooms.length === 0) {
      warnings.push('No available rooms found');
      return this.buildResult([], activeCourses, warnings);
    }

    if (activeCourses.length === 0) {
      warnings.push('No courses found for selected semester and filters');
      return this.buildResult([], [], warnings);
    }

    // Sort courses by priority (year level, credits)
    const prioritizedCourses = this.prioritizeCourses(activeCourses);

    // Generate sessions for each course
    for (const course of prioritizedCourses) {
      const courseFaculty = faculty.find(f => f.departmentId === course.departmentId);
      
      if (!courseFaculty) {
        warnings.push(`No faculty found for course: ${course.name} (${course.code})`);
        unscheduledCourses.push(course);
        continue;
      }

      // Determine session types needed for this course
      const sessionTypes = this.getRequiredSessionTypes(course);
      
      // Schedule each session type
      for (const sessionType of sessionTypes) {
        const scheduled = this.scheduleCourseSession(
          course,
          courseFaculty,
          availableRooms,
          sessionType,
          selectedYear,
          selectedSemester
        );

        if (scheduled) {
          newSlots.push(scheduled);
        } else {
          warnings.push(
            `Failed to schedule ${sessionType} for ${course.name} (${course.code})`
          );
          if (!unscheduledCourses.find(c => c.id === course.id)) {
            unscheduledCourses.push(course);
          }
        }
      }
    }

    // Persist slots to database
    const persistedSlots: TimeSlot[] = [];
    for (const template of newSlots) {
      try {
        const slot = await this.db.create<TimeSlot>('timeSlots', {
          ...template,
          academicYear: selectedYear,
          semester: selectedSemester,
          isActive: true,
        });
        persistedSlots.push(slot);
      } catch (error) {
        warnings.push(`Failed to persist slot for ${template.courseId}`);
      }
    }

    return this.buildResult(persistedSlots, unscheduledCourses, warnings);
  }

  /**
   * Prioritize courses for scheduling
   * Priority order: Year level (1st years first), Core courses, Credits
   */
  private prioritizeCourses(courses: Course[]): Course[] {
    return courses.sort((a, b) => {
      // First years get priority
      if (a.yearLevel !== b.yearLevel) {
        return a.yearLevel - b.yearLevel;
      }
      // Core courses get priority
      if (a.isCore !== b.isCore) {
        return a.isCore ? -1 : 1;
      }
      // Higher credit courses get priority
      return b.credits - a.credits;
    });
  }

  /**
   * Determine required session types for a course
   * PNG Unitech standard: Lecture, Tutorial, Lab/Practical
   */
  private getRequiredSessionTypes(course: Course): LessonType[] {
    const sessions: LessonType[] = [];
    
    // All courses need lectures
    sessions.push(LessonType.Lecture);
    
    // All courses need tutorials
    sessions.push(LessonType.Tutorial);
    
    // Lab/practical courses need lab sessions (if enabled)
    if (this.constraints.includeLabSessions) {
      if (course.name.toLowerCase().includes('lab') || 
          course.name.toLowerCase().includes('practical') ||
          course.code.toLowerCase().includes('lab')) {
        sessions.push(LessonType.Lab);
      } else {
        // Non-lab courses get an additional tutorial or workshop
        sessions.push(LessonType.Tutorial);
      }
    } else {
      // If labs disabled, add extra tutorial
      sessions.push(LessonType.Tutorial);
    }
    
    return sessions;
  }

  /**
   * Schedule a single session for a course
   */
  private scheduleCourseSession(
    course: Course,
    faculty: Faculty,
    rooms: Room[],
    sessionType: LessonType,
    year: string,
    semester: number
  ): TimeSlotTemplate | null {
    // Find suitable room based on session type
    const suitableRooms = this.findSuitableRooms(rooms, sessionType, course);
    
    if (suitableRooms.length === 0) {
      return null;
    }

    // Try to find available slot
    for (const day of this.constraints.daysOfWeek) {
      for (const time of this.constraints.preferredTimePeriods) {
        for (const room of suitableRooms) {
          // Check all constraints
          if (this.canSchedule(course, faculty, room, day, time)) {
            const endTime = this.addHours(time, this.constraints.sessionDuration);
            const sessionCount = (this.courseSessionCount.get(course.id) || 0) + 1;
            this.courseSessionCount.set(course.id, sessionCount);

            const slot: TimeSlotTemplate = {
              courseId: course.id,
              facultyId: faculty.id,
              roomId: room.id,
              departmentId: course.departmentId,
              dayOfWeek: day,
              startTime: time,
              endTime,
              yearLevel: course.yearLevel,
              type: sessionType,
              sessionNumber: sessionCount
            };

            // Mark slot as scheduled
            this.markScheduled(slot);
            
            return slot;
          }
        }
      }
    }

    return null;
  }

  /**
   * Find suitable rooms for session type
   */
  private findSuitableRooms(rooms: Room[], sessionType: LessonType, course: Course): Room[] {
    let suitable = rooms.filter(r => r.available);

    // Match room type to session type
    switch (sessionType) {
      case LessonType.Lab:
        suitable = suitable.filter(r => 
          r.type === RoomType.Lab || 
          r.type === RoomType.Computer ||
          r.type === RoomType.Workshop
        );
        break;
      case LessonType.Tutorial:
        suitable = suitable.filter(r => 
          r.type === RoomType.Tutorial || 
          r.type === RoomType.Lecture
        );
        break;
      case LessonType.Lecture:
        suitable = suitable.filter(r => 
          r.type === RoomType.Lecture
        );
        break;
      case LessonType.Workshop:
        suitable = suitable.filter(r => 
          r.type === RoomType.Workshop ||
          r.type === RoomType.Lab
        );
        break;
      default:
        // Any room type will do
        break;
    }

    // Sort by capacity (prefer larger rooms for lectures)
    suitable.sort((a, b) => {
      if (sessionType === LessonType.Lecture) {
        return b.capacity - a.capacity; // Larger first
      } else {
        return a.capacity - b.capacity; // Smaller first for tutorials/labs
      }
    });

    return suitable;
  }

  /**
   * Check if a slot can be scheduled without conflicts
   */
  private canSchedule(
    course: Course,
    faculty: Faculty,
    room: Room,
    day: number,
    time: string
  ): boolean {
    const endTime = this.addHours(time, this.constraints.sessionDuration);

    // Check room availability
    const roomKey = `${day}-${time}-room-${room.id}`;
    if (this.scheduledSlots.has(roomKey)) {
      return false;
    }

    // Check faculty availability
    const facultyKey = `${day}-${time}-faculty-${faculty.id}`;
    if (this.scheduledSlots.has(facultyKey)) {
      return false;
    }

    // Check year level conflict (students from same year/program can't have overlapping classes)
    const yearLevelKey = `${day}-${time}-year-${course.yearLevel}-dept-${course.departmentId}`;
    if (this.scheduledSlots.has(yearLevelKey)) {
      return false;
    }

    // Check faculty preferences (if enabled)
    if (this.constraints.respectFacultyPreferences && faculty.preferences) {
      if (faculty.preferences.noAfternoons && parseInt(time.split(':')[0]) >= 13) {
        return false;
      }
      if (faculty.preferences.preferredDays && 
          !faculty.preferences.preferredDays.includes(day)) {
        return false;
      }
    }

    // Check daily limits
    const facultyDailyHours = this.getFacultyDailyHours(faculty.id, day);
    if (facultyDailyHours + this.constraints.sessionDuration > this.constraints.maxDailyHoursPerFaculty) {
      return false;
    }

    return true;
  }

  /**
   * Mark a slot as scheduled in tracking maps
   */
  private markScheduled(slot: TimeSlotTemplate): void {
    const key = `${slot.dayOfWeek}-${slot.startTime}`;
    
    // Mark room
    this.scheduledSlots.set(`${key}-room-${slot.roomId}`, [slot]);
    
    // Mark faculty
    this.scheduledSlots.set(`${key}-faculty-${slot.facultyId}`, [slot]);
    
    // Mark year level
    this.scheduledSlots.set(
      `${key}-year-${slot.yearLevel}-dept-${slot.departmentId}`, 
      [slot]
    );
  }

  /**
   * Calculate total hours scheduled for faculty on a specific day
   */
  private getFacultyDailyHours(facultyId: string, day: number): number {
    let totalHours = 0;
    
    this.scheduledSlots.forEach((slots, key) => {
      if (key.includes(`${day}-`) && key.includes(`faculty-${facultyId}`)) {
        totalHours += this.constraints.sessionDuration;
      }
    });
    
    return totalHours;
  }

  /**
   * Add hours to time string
   */
  private addHours(time: string, hours: number): string {
    const [h, m] = time.split(':').map(Number);
    const newHour = h + hours;
    return `${String(newHour).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  /**
   * Build final result
   */
  private buildResult(
    slots: TimeSlot[],
    unscheduledCourses: Course[],
    warnings: string[]
  ): GenerationResult {
    const totalCourses = this.courseSessionCount.size + unscheduledCourses.length;
    const coursesCovered = this.courseSessionCount.size;
    
    return {
      slots,
      unscheduledCourses,
      warnings,
      statistics: {
        totalSlots: slots.length,
        coursesCovered,
        coursesNotCovered: unscheduledCourses.length,
        utilizationRate: totalCourses > 0 ? (coursesCovered / totalCourses) * 100 : 0
      }
    };
  }
}

/**
 * Factory function to create and run generator
 */
export async function generateTimetable(
  db: TimetableDB,
  courses: Course[],
  faculty: Faculty[],
  rooms: Room[],
  students: Student[],
  programs: Program[],
  selectedYear: string,
  selectedSemester: number,
  constraints?: Partial<GenerationConstraints>,
  filters?: GenerationFilters
): Promise<GenerationResult> {
  const generator = new TimetableGenerator(db, constraints);
  return generator.generate(
    courses,
    faculty,
    rooms,
    students,
    programs,
    selectedYear,
    selectedSemester,
    filters
  );
}
