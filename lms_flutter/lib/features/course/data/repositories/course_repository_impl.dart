import '../../domain/entities/course.dart';
import '../../domain/repositories/course_repository.dart';
import '../datasources/course_remote_data_source.dart';

class CourseRepositoryImpl implements CourseRepository {
  final CourseRemoteDataSource remoteDataSource;

  CourseRepositoryImpl({required this.remoteDataSource});

  @override
  Future<Course> getCourseDetails(String courseId) async {
    return await remoteDataSource.getCourseDetails(courseId);
  }

  @override
  Future<List<Course>> getEnrolledCourses() async {
    return await remoteDataSource.getEnrolledCourses();
  }
}
