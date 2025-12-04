// hooks/useUnitectConstraints.ts
'use client';

import { useState, useCallback, useEffect } from 'react';
import { TimeSlot, Course, Program } from '@/types/database';
import { UnitectConstraintValidator, CourseHourRequirement, ProgramScheduleValidation } from '@/services/unitectConstraintValidator';

export function useUnitectConstraints(
  timeSlots: TimeSlot[],
  courses: Course[],
  programs: Program[]
) {
  const [validator, setValidator] = useState<UnitectConstraintValidator | null>(null);
  const [validations, setValidations] = useState<Map<string, ProgramScheduleValidation>>(new Map());
  const [sessionErrors, setSessionErrors] = useState<Map<string, string>>(new Map());

  // Initialize validator
  useEffect(() => {
    if (timeSlots && courses && programs) {
      const newValidator = new UnitectConstraintValidator(timeSlots, courses, programs);
      setValidator(newValidator);
    }
  }, [timeSlots, courses, programs]);

  /**
   * Validate a program's complete schedule
   */
  const validateProgram = useCallback(
    (programId: string, yearLevel: number, academicYear: string, semester: number) => {
      if (!validator) return null;
      const validation = validator.validateProgramSchedule(
        programId,
        yearLevel,
        academicYear,
        semester
      );
      
      // Store validation
      const key = `${programId}-${yearLevel}-${academicYear}-${semester}`;
      setValidations(prev => new Map(prev).set(key, validation));
      
      return validation;
    },
    [validator]
  );

  /**
   * Validate a time slot's duration (must be 2 hours)
   */
  const validateSessionDuration = useCallback(
    (startTime: string, endTime: string, slotId?: string): { isValid: boolean; error?: string } => {
      if (!validator) return { isValid: false, error: 'Validator not initialized' };
      
      const result = validator.validateSessionDuration(startTime, endTime);
      
      if (!result.isValid && slotId) {
        setSessionErrors(prev => new Map(prev).set(slotId, result.error || 'Invalid session duration'));
      }
      
      return result;
    },
    [validator]
  );

  /**
   * Validate if a class should be split
   */
  const validateSplitRequirement = useCallback(
    (courseId: string, enrollment: number, isSplit: boolean) => {
      if (!validator) return { shouldBeSplit: false, recommendation: '' };
      return validator.validateSplitClassRequirement(courseId, enrollment, isSplit);
    },
    [validator]
  );

  /**
   * Get program schedule summary
   */
  const getProgramSummary = useCallback(
    (programId: string, yearLevel: number, academicYear: string, semester: number) => {
      if (!validator) return null;
      return validator.getProgramScheduleSummary(programId, yearLevel, academicYear, semester);
    },
    [validator]
  );

  /**
   * Get scheduling recommendations
   */
  const getRecommendations = useCallback(
    (programId: string, yearLevel: number, academicYear: string, semester: number) => {
      if (!validator) return [];
      return validator.getSchedulingRecommendations(programId, yearLevel, academicYear, semester);
    },
    [validator]
  );

  /**
   * Check all programs for conflicts
   */
  const validateAllPrograms = useCallback(
    (academicYear: string, semester: number) => {
      if (!validator || !programs) return [];
      
      const results: ProgramScheduleValidation[] = [];
      
      for (const program of programs) {
        for (let year = 1; year <= 4; year++) {
          const validation = validator.validateProgramSchedule(
            program.id,
            year,
            academicYear,
            semester
          );
          
          if (!validation.isValid) {
            results.push(validation);
          }
        }
      }
      
      return results;
    },
    [validator, programs]
  );

  /**
   * Get course hour requirements for a specific course
   */
  const getCourseHourRequirement = useCallback(
    (courseId: string, yearLevel: number, academicYear: string, semester: number): CourseHourRequirement | null => {
      if (!validator) return null;
      
      const validation = validator.validateProgramSchedule(
        courses.find(c => c.id === courseId)?.programId || '',
        yearLevel,
        academicYear,
        semester
      );
      
      return validation.courseBreakdown.find(c => c.courseId === courseId) || null;
    },
    [validator, courses]
  );

  return {
    validator,
    validations,
    sessionErrors,
    validateProgram,
    validateSessionDuration,
    validateSplitRequirement,
    getProgramSummary,
    getRecommendations,
    validateAllPrograms,
    getCourseHourRequirement
  };
}
