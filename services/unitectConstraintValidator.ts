// services/unitectConstraintValidator.ts
// PNG Unitech Specific Constraint Validation

import { TimeSlot, Course, Program } from '@/types/database';

export interface CourseHourRequirement {
  courseId: string;
  courseName: string;
  requiredHoursPerWeek: number;
  scheduledHours: number;
  lectures: number;
  tutorials: number;
  labs: number;
  practicals: number;
  projects: number;
  hoursPerSessionType: Map<string, number>;
  sessionTypes: Array<{ type: string; hours: number; sessions: number }>;
  isComplete: boolean;
  remainingHours: number;
}

export interface ProgramScheduleValidation {
  programId: string;
  programName: string;
  yearLevel: number;
  totalSubjectsRequired: number;
  subjectsScheduled: number;
  totalHoursRequired: number;
  totalHoursScheduled: number;
  courseBreakdown: CourseHourRequirement[];
  isValid: boolean;
  warnings: string[];
  errors: string[];
}

export class UnitectConstraintValidator {
  private readonly SUBJECTS_PER_PROGRAM = 4;
  private readonly HOURS_PER_SUBJECT = 6;
  private readonly HOURS_PER_SESSION_TYPE = 2; // Each session type must be 2 hours
  private readonly SESSION_TYPES = [
    'lecture',
    'tutorial',
    'lab',
    'practical',
    'project'
  ];

  constructor(
    private timeSlots: TimeSlot[],
    private courses: Course[],
    private programs: Program[]
  ) {}

  /**
   * Validate entire program schedule for Unitech requirements:
   * - 4 subjects per program
   * - 6 hours per subject per week (split into 5 session types of 2 hours each)
   * - All split classes for large classes
   */
  validateProgramSchedule(
    programId: string,
    yearLevel: number,
    academicYear: string,
    semester: number
  ): ProgramScheduleValidation {
    const program = this.programs.find(p => p.id === programId);
    if (!program) {
      return {
        programId,
        programName: 'Unknown Program',
        yearLevel,
        totalSubjectsRequired: this.SUBJECTS_PER_PROGRAM,
        subjectsScheduled: 0,
        totalHoursRequired: this.SUBJECTS_PER_PROGRAM * this.HOURS_PER_SUBJECT,
        totalHoursScheduled: 0,
        courseBreakdown: [],
        isValid: false,
        warnings: [],
        errors: ['Program not found']
      };
    }

    const errors: string[] = [];
    const warnings: string[] = [];
    const courseBreakdown: CourseHourRequirement[] = [];

    // Get all courses for this program
    const programCourses = this.courses.filter(
      c => c.programId === programId
    );

    let totalHoursScheduled = 0;

    // Analyze each course
    for (const course of programCourses) {
      const courseSlots = this.timeSlots.filter(
        slot =>
          slot.courseId === course.id &&
          slot.yearLevel === yearLevel &&
          slot.academicYear === academicYear &&
          slot.semester === semester
      );

      const hoursPerSessionType = new Map<string, number>();
      let totalHours = 0;

      // Track hours by session type
      for (const sessionType of this.SESSION_TYPES) {
        const sessionSlots = courseSlots.filter(
          slot => slot.type?.toLowerCase() === sessionType.toLowerCase()
        );

        const hours = sessionSlots.reduce((sum, slot) => {
          return sum + this.calculateDurationHours(slot.startTime, slot.endTime);
        }, 0);

        if (hours > 0) {
          hoursPerSessionType.set(sessionType, hours);
          totalHours += hours;
        }
      }

      totalHoursScheduled += totalHours;

      // Build session type summary
      const sessionTypes = Array.from(hoursPerSessionType.entries()).map(
        ([type, hours]) => ({
          type,
          hours,
          sessions: hours / this.HOURS_PER_SESSION_TYPE
        })
      );

      const courseRequirement: CourseHourRequirement = {
        courseId: course.id,
        courseName: course.name,
        requiredHoursPerWeek: this.HOURS_PER_SUBJECT,
        scheduledHours: totalHours,
        lectures: hoursPerSessionType.get('lecture') || 0,
        tutorials: hoursPerSessionType.get('tutorial') || 0,
        labs: hoursPerSessionType.get('lab') || 0,
        practicals: hoursPerSessionType.get('practical') || 0,
        projects: hoursPerSessionType.get('project') || 0,
        hoursPerSessionType,
        sessionTypes,
        isComplete: totalHours === this.HOURS_PER_SUBJECT,
        remainingHours: this.HOURS_PER_SUBJECT - totalHours
      };

      courseBreakdown.push(courseRequirement);

      // Validate course-specific constraints
      this.validateCourseHourRequirements(
        courseRequirement,
        errors,
        warnings
      );
    }

    // Check total subjects requirement
    const subjectsScheduled = courseBreakdown.filter(c => c.scheduledHours > 0)
      .length;

    if (subjectsScheduled < this.SUBJECTS_PER_PROGRAM) {
      errors.push(
        `Missing subjects: Only ${subjectsScheduled} of ${this.SUBJECTS_PER_PROGRAM} subjects are scheduled`
      );
    }

    // Check total hours requirement
    const totalHoursRequired =
      this.SUBJECTS_PER_PROGRAM * this.HOURS_PER_SUBJECT;

    if (totalHoursScheduled < totalHoursRequired) {
      errors.push(
        `Insufficient total hours: ${totalHoursScheduled} hours scheduled, ${totalHoursRequired} hours required`
      );
    }

    return {
      programId,
      programName: program.name,
      yearLevel,
      totalSubjectsRequired: this.SUBJECTS_PER_PROGRAM,
      subjectsScheduled,
      totalHoursRequired,
      totalHoursScheduled,
      courseBreakdown,
      isValid: errors.length === 0,
      warnings,
      errors
    };
  }

  /**
   * Validate individual course hour requirements
   */
  private validateCourseHourRequirements(
    requirement: CourseHourRequirement,
    errors: string[],
    warnings: string[]
  ): void {
    // Check if course is partially scheduled
    if (requirement.scheduledHours > 0 && requirement.scheduledHours < this.HOURS_PER_SUBJECT) {
      warnings.push(
        `${requirement.courseName}: ${requirement.scheduledHours} hours scheduled, ${requirement.remainingHours} hours remaining to meet 6-hour requirement`
      );
    }

    // Check if course exceeds required hours
    if (requirement.scheduledHours > this.HOURS_PER_SUBJECT) {
      errors.push(
        `${requirement.courseName}: ${requirement.scheduledHours} hours scheduled exceeds 6-hour weekly requirement`
      );
    }

    // Check session type distribution
    for (const [sessionType, hours] of requirement.hoursPerSessionType.entries()) {
      if (hours !== this.HOURS_PER_SESSION_TYPE) {
        warnings.push(
          `${requirement.courseName} - ${sessionType}: ${hours} hours assigned, expecting ${this.HOURS_PER_SESSION_TYPE} hours`
        );
      }
    }

    // Check if all session types are present (should have 5 x 2-hour sessions)
    if (requirement.hoursPerSessionType.size < this.SESSION_TYPES.length) {
      const missingTypes = this.SESSION_TYPES.filter(
        t => !requirement.hoursPerSessionType.has(t)
      );
      warnings.push(
        `${requirement.courseName}: Missing session types: ${missingTypes.join(', ')}`
      );
    }
  }

  /**
   * Check if a specific time slot respects the 2-hour session requirement
   */
  validateSessionDuration(startTime: string, endTime: string): {
    isValid: boolean;
    actualHours: number;
    error?: string;
  } {
    const hours = this.calculateDurationHours(startTime, endTime);

    if (hours !== this.HOURS_PER_SESSION_TYPE) {
      return {
        isValid: false,
        actualHours: hours,
        error: `Session must be exactly ${this.HOURS_PER_SESSION_TYPE} hours (2 hours). This session is ${hours} hours.`
      };
    }

    return {
      isValid: true,
      actualHours: hours
    };
  }

  /**
   * Validate split class requirement for large classes
   */
  validateSplitClassRequirement(
    courseId: string,
    totalEnrollment: number,
    isSplit: boolean
  ): {
    shouldBeSplit: boolean;
    recommendation: string;
  } {
    const LARGE_CLASS_THRESHOLD = 50; // Define what's considered large

    if (totalEnrollment >= LARGE_CLASS_THRESHOLD && !isSplit) {
      return {
        shouldBeSplit: true,
        recommendation: `Class with ${totalEnrollment} students exceeds ${LARGE_CLASS_THRESHOLD} student threshold. Consider splitting into smaller groups.`
      };
    }

    if (totalEnrollment < LARGE_CLASS_THRESHOLD && isSplit) {
      return {
        shouldBeSplit: false,
        recommendation: `Class with ${totalEnrollment} students is below split threshold. Regular class scheduling should be sufficient.`
      };
    }

    return {
      shouldBeSplit: false,
      recommendation: ''
    };
  }

  /**
   * Get schedule summary for a program year
   */
  getProgramScheduleSummary(
    programId: string,
    yearLevel: number,
    academicYear: string,
    semester: number
  ): {
    completedCourses: string[];
    incompleteCourses: string[];
    unscheduledCourses: string[];
    totalProgress: number;
  } {
    const validation = this.validateProgramSchedule(
      programId,
      yearLevel,
      academicYear,
      semester
    );

    const completed = validation.courseBreakdown
      .filter(c => c.isComplete)
      .map(c => c.courseName);

    const incomplete = validation.courseBreakdown
      .filter(c => c.scheduledHours > 0 && !c.isComplete)
      .map(c => c.courseName);

    const unscheduled = validation.courseBreakdown
      .filter(c => c.scheduledHours === 0)
      .map(c => c.courseName);

    const totalProgress =
      (validation.totalHoursScheduled / validation.totalHoursRequired) * 100;

    return {
      completedCourses: completed,
      incompleteCourses: incomplete,
      unscheduledCourses: unscheduled,
      totalProgress: Math.round(totalProgress)
    };
  }

  /**
   * Helper: Calculate duration in hours from start and end time strings
   */
  private calculateDurationHours(startTime: string, endTime: string): number {
    const start = new Date(`1970/01/01 ${startTime}`);
    const end = new Date(`1970/01/01 ${endTime}`);
    const durationMs = end.getTime() - start.getTime();
    return durationMs / (1000 * 60 * 60);
  }

  /**
   * Get recommendations for next time slot to schedule
   */
  getSchedulingRecommendations(
    programId: string,
    yearLevel: number,
    academicYear: string,
    semester: number
  ): string[] {
    const validation = this.validateProgramSchedule(
      programId,
      yearLevel,
      academicYear,
      semester
    );

    const recommendations: string[] = [];

    // Recommend incomplete courses first
    const incompleteCount = validation.courseBreakdown.filter(
      c => c.scheduledHours > 0 && !c.isComplete
    ).length;

    if (incompleteCount > 0) {
      recommendations.push(
        `Complete ${incompleteCount} course(s) that are partially scheduled`
      );
    }

    // Recommend unscheduled courses
    const unscheduledCount = validation.courseBreakdown.filter(
      c => c.scheduledHours === 0
    ).length;

    if (unscheduledCount > 0) {
      recommendations.push(
        `Schedule ${unscheduledCount} course(s) that are not yet added to the timetable`
      );
    }

    // Missing session types
    validation.courseBreakdown.forEach(course => {
      if (course.sessionTypes.length < this.SESSION_TYPES.length) {
        const missing = this.SESSION_TYPES.filter(
          t => !course.hoursPerSessionType.has(t)
        );
        recommendations.push(
          `${course.courseName}: Add missing session types: ${missing.join(', ')}`
        );
      }
    });

    return recommendations;
  }
}
