import '../entities/course.dart';

abstract class CourseRepository {
  Future<Course> getCourseDetails(String courseId);
  Future<List<Course>> getEnrolledCourses();
}
