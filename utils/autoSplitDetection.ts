// utils/autoSplitDetection.ts
// Auto-detection and recommendation for large class splitting

import { Student, Room } from '@/types/database';

export interface SplitRecommendation {
  shouldSplit: boolean;
  estimatedEnrollment: number;
  recommendedGroups: number;
  groupSize: number;
  reason: string;
  minRoomCapacity: number;
  availableRooms: number;
}

export interface GroupAllocation {
  groupName: string;
  maxStudents: number;
  recommendedRoom?: string;
}

const LARGE_CLASS_THRESHOLD = 50;
const MIN_GROUP_SIZE = 25;
const MAX_GROUP_SIZE = 40;

/**
 * Detect if a class should be split based on enrollment
 * PNG Unitech Standard: Classes with 50+ students should be split
 */
export function detectSplitRequirement(
  courseId: string,
  enrolledStudents: Student[],
  availableRooms: Room[]
): SplitRecommendation {
  const courseStudents = enrolledStudents.filter(s => 
    s.enrolledCourses?.includes(courseId)
  );
  
  const estimatedEnrollment = courseStudents.length || 50; // Default to 50 if no enrollment data
  
  if (estimatedEnrollment < LARGE_CLASS_THRESHOLD) {
    const maxCapacity = availableRooms.length > 0 
      ? Math.max(...availableRooms.map(r => r.capacity || 0))
      : 100;
    
    return {
      shouldSplit: false,
      estimatedEnrollment,
      recommendedGroups: 1,
      groupSize: estimatedEnrollment,
      reason: `Class size (${estimatedEnrollment}) is below threshold (${LARGE_CLASS_THRESHOLD})`,
      minRoomCapacity: maxCapacity,
      availableRooms: availableRooms.length
    };
  }

  // Calculate number of groups needed
  let recommendedGroups = Math.ceil(estimatedEnrollment / MAX_GROUP_SIZE);
  
  // Ensure minimum group size
  if (Math.ceil(estimatedEnrollment / recommendedGroups) < MIN_GROUP_SIZE) {
    recommendedGroups = Math.max(1, Math.floor(estimatedEnrollment / MIN_GROUP_SIZE));
  }

  const groupSize = Math.ceil(estimatedEnrollment / recommendedGroups);
  
  // Check if we have enough rooms
  const smallRoomsAvailable = availableRooms.filter(r => r.capacity && r.capacity >= groupSize).length;

  return {
    shouldSplit: true,
    estimatedEnrollment,
    recommendedGroups,
    groupSize,
    reason: `Class size (${estimatedEnrollment}) exceeds threshold (${LARGE_CLASS_THRESHOLD}). Recommend splitting into ${recommendedGroups} group(s) of ~${groupSize} students each.`,
    minRoomCapacity: groupSize,
    availableRooms: smallRoomsAvailable
  };
}

/**
 * Generate automatic group allocation
 */
export function generateAutoGroupAllocation(
  recommendedGroups: number,
  groupSize: number,
  availableRooms: Room[]
): GroupAllocation[] {
  const groups: GroupAllocation[] = [];
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const suitableRooms = availableRooms.filter(r => r.capacity && r.capacity >= groupSize);

  for (let i = 0; i < recommendedGroups; i++) {
    const groupName = `Group ${letters[i]}`;
    const room = suitableRooms[i % suitableRooms.length]; // Cycle through rooms
    
    groups.push({
      groupName,
      maxStudents: groupSize,
      recommendedRoom: room ? `${room.code} (Capacity: ${room.capacity})` : undefined
    });
  }

  return groups;
}

/**
 * Validate if split configuration meets requirements
 */
export function validateSplitConfiguration(
  totalStudents: number,
  groups: Array<{ maxStudents: number }>,
  rooms: Room[]
): { isValid: boolean; warnings: string[]; errors: string[] } {
  const warnings: string[] = [];
  const errors: string[] = [];

  const totalCapacity = groups.reduce((sum, g) => sum + (g.maxStudents || 0), 0);
  
  if (totalCapacity < totalStudents) {
    errors.push(`Total group capacity (${totalCapacity}) is less than enrollment (${totalStudents})`);
  }

  // Check room availability
  for (const group of groups) {
    const suitableRooms = rooms.filter(r => r.capacity && r.capacity >= (group.maxStudents || 0));
    if (suitableRooms.length === 0) {
      warnings.push(`No suitable room found for group with ${group.maxStudents} students`);
    }
  }

  return {
    isValid: errors.length === 0,
    warnings,
    errors
  };
}

/**
 * Calculate expected completion time for split class setup
 */
export function estimateSetupTime(numberOfGroups: number): string {
  const minutesPerGroup = 5; // Estimated time to configure each group
  const minutes = numberOfGroups * minutesPerGroup;
  
  if (minutes < 60) {
    return `${minutes} minutes`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}
