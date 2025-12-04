// utils/conflictResolutionSuggestions.ts
// PNG Unitech specific conflict resolution suggestions

import { TimeSlot, Faculty, Room, Course } from '@/types/database';

export interface ResolutionSuggestion {
  priority: number; // 1-5, where 1 is highest priority
  suggestion: string;
  actionableSteps: string[];
  estimatedEffortHours: number;
}

export class ConflictResolutionSuggestions {
  /**
   * Get specific resolution suggestions for Unitech constraints
   */
  static get2HourSessionFix(
    slot: TimeSlot,
    startTime: string,
    endTime: string
  ): ResolutionSuggestion[] {
    const start = new Date(`1970/01/01 ${startTime}`);
    const end = new Date(`1970/01/01 ${endTime}`);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

    if (hours === 2) {
      return [];
    }

    const suggestions: ResolutionSuggestion[] = [];

    if (hours < 2) {
      suggestions.push({
        priority: 1,
        suggestion: `Session is only ${hours} hours. Extend end time by ${2 - hours} hour(s)`,
        actionableSteps: [
          `Current time: ${startTime} - ${endTime}`,
          `Required: 2 hours exactly`,
          `Suggested: ${startTime} - ${this.addHoursToTime(startTime, 2)}`
        ],
        estimatedEffortHours: 0.25
      });
    } else if (hours > 2) {
      suggestions.push({
        priority: 2,
        suggestion: `Session is ${hours} hours. Consider splitting into multiple 2-hour sessions`,
        actionableSteps: [
          `Session 1: ${startTime} - ${this.addHoursToTime(startTime, 2)}`,
          `Session 2: ${this.addHoursToTime(startTime, 2)} - ${this.addHoursToTime(startTime, 4)}`,
          `Verify room and faculty availability for both slots`
        ],
        estimatedEffortHours: 1
      });
    }

    return suggestions;
  }

  /**
   * Get suggestions for missing session types
   */
  static getMissingSessionTypesFix(
    courseName: string,
    existingTypes: string[]
  ): ResolutionSuggestion[] {
    const requiredTypes = ['lecture', 'tutorial', 'lab', 'practical', 'project'];
    const missingTypes = requiredTypes.filter(t => !existingTypes.includes(t));

    if (missingTypes.length === 0) {
      return [];
    }

    return [
      {
        priority: 1,
        suggestion: `${courseName} is missing ${missingTypes.length} session type(s)`,
        actionableSteps: [
          `Missing types: ${missingTypes.join(', ')}`,
          `Add ${missingTypes.length} new time slot(s) for missing types`,
          `Each session must be exactly 2 hours`,
          `Total hours should be 6 hours per week (5 types × 2 hours)`
        ],
        estimatedEffortHours: missingTypes.length * 0.5
      }
    ];
  }

  /**
   * Get suggestions for faculty double-booking
   */
  static getFacultyConflictFix(
    faculty: Faculty,
    conflictingSlots: TimeSlot[]
  ): ResolutionSuggestion[] {
    return [
      {
        priority: 1,
        suggestion: `${faculty.firstName} ${faculty.lastName} is double-booked`,
        actionableSteps: [
          `Conflicting times: ${conflictingSlots.map(s => `${s.startTime}-${s.endTime}`).join(', ')}`,
          `Option 1: Assign different faculty member to one of the slots`,
          `Option 2: Move one slot to a different time`,
          `Option 3: Use split class if applicable`
        ],
        estimatedEffortHours: 0.5
      }
    ];
  }

  /**
   * Get suggestions for room conflicts
   */
  static getRoomConflictFix(
    room: Room,
    conflictingSlots: TimeSlot[]
  ): ResolutionSuggestion[] {
    return [
      {
        priority: 1,
        suggestion: `${room.name} is double-booked`,
        actionableSteps: [
          `Conflicting times: ${conflictingSlots.map(s => `${s.startTime}-${s.endTime}`).join(', ')}`,
          `Option 1: Use an available room for one slot`,
          `Option 2: Move one slot to a different time`,
          `Option 3: Use virtual/hybrid format for one class`
        ],
        estimatedEffortHours: 0.5
      }
    ];
  }

  /**
   * Get suggestions for student schedule conflicts
   */
  static getStudentConflictFix(
    yearLevel: number,
    conflictingCourses: string[]
  ): ResolutionSuggestion[] {
    return [
      {
        priority: 1,
        suggestion: `Year ${yearLevel} students have course conflicts`,
        actionableSteps: [
          `Conflicting courses: ${conflictingCourses.join(', ')}`,
          `Option 1: Move one course to a different time slot`,
          `Option 2: Use split class for one course (separate groups at different times)`,
          `Option 3: Consider joint session if both courses share students`
        ],
        estimatedEffortHours: 1
      }
    ];
  }

  /**
   * Get suggestions for large class splitting
   */
  static getLargeClassSplitFix(
    courseName: string,
    enrollment: number
  ): ResolutionSuggestion[] {
    if (enrollment < 50) {
      return [];
    }

    const groupCount = Math.ceil(enrollment / 40); // Roughly 40 students per group

    return [
      {
        priority: 2,
        suggestion: `${courseName} has ${enrollment} students (exceeds 50 threshold)`,
        actionableSteps: [
          `Class size: ${enrollment} students`,
          `Recommended: Split into ${groupCount} groups of ~${Math.ceil(enrollment / groupCount)} students each`,
          `Create ${groupCount - 1} additional time slots for this course`,
          `Assign rooms and faculty to each group`,
          `Ensure all 5 session types for each group`
        ],
        estimatedEffortHours: groupCount * 2
      }
    ];
  }

  /**
   * Helper: Add hours to time string
   */
  private static addHoursToTime(time: string, hours: number): string {
    const [h, m] = time.split(':').map(Number);
    const newHour = (h + hours) % 24;
    return `${String(newHour).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  /**
   * Get priority ranking of all issues
   */
  static prioritizeAllIssues(suggestions: ResolutionSuggestion[]): ResolutionSuggestion[] {
    return [...suggestions].sort((a, b) => a.priority - b.priority);
  }
}

export default ConflictResolutionSuggestions;
