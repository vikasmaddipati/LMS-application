import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AssignmentService {
  constructor(private readonly prisma: PrismaService) {}

  async getAssignmentsByInstructor(tenantId: string, instructorId: string) {
    // Get courses for this instructor to filter assignments
    const courses = await this.prisma.extended.course.findMany({
      where: { tenantId, instructorId },
      select: { id: true }
    });
    const courseIds = courses.map((c: any) => c.id);

    return (this.prisma.extended as any).assignment.findMany({
      where: {
        tenantId,
        courseId: { in: courseIds }
      },
      include: {
        rubrics: true,
        submissions: {
          include: {
            // Include student details for grading (dummy relation as it doesn't exist directly on Submission, wait! let's check schema. Actually submission has studentId, but no direct relation in prisma schema to User. We'll return just studentId for now and fetch names if needed).
          }
        }
      },
      orderBy: { dueDate: 'asc' }
    });
  }

  async createAssignment(tenantId: string, data: any) {
    const { courseId, title, description, maxScore, dueDate, rubrics } = data;
    
    return (this.prisma.extended as any).assignment.create({
      data: {
        tenantId,
        courseId,
        title,
        description,
        maxScore,
        dueDate: new Date(dueDate),
        rubrics: {
          create: rubrics // Array of { criterion, maxPoints }
        }
      },
      include: { rubrics: true }
    });
  }

  async gradeSubmission(submissionId: string, data: any) {
    const { gradedScore, teacherNote } = data;
    
    return (this.prisma.extended as any).assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        gradedScore,
        teacherNote
      }
    });
  }
}
