import 'package:dio/dio.dart';
import '../models/course_model.dart';

abstract class CourseRemoteDataSource {
  Future<CourseModel> getCourseDetails(String courseId);
  Future<List<CourseModel>> getEnrolledCourses();
}

class CourseRemoteDataSourceImpl implements CourseRemoteDataSource {
  final Dio dio;

  CourseRemoteDataSourceImpl({required this.dio});

  @override
  Future<CourseModel> getCourseDetails(String courseId) async {
    final response = await dio.get('/api/v1/courses/$courseId');
    return CourseModel.fromJson(response.data);
  }

  @override
  Future<List<CourseModel>> getEnrolledCourses() async {
    final response = await dio.get('/api/v1/enrollments');
    return (response.data as List).map((json) => CourseModel.fromJson(json['course'])).toList();
  }
}
