import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/entities/course.dart';
import '../../domain/repositories/course_repository.dart';

// --- EVENTS ---
abstract class CourseEvent extends Equatable {
  const CourseEvent();
  @override
  List<Object> get props => [];
}

class LoadEnrolledCourses extends CourseEvent {}

class LoadCourseDetails extends CourseEvent {
  final String courseId;
  const LoadCourseDetails(this.courseId);
  
  @override
  List<Object> get props => [courseId];
}

// --- STATES ---
abstract class CourseState extends Equatable {
  const CourseState();
  @override
  List<Object?> get props => [];
}

class CourseInitial extends CourseState {}
class CourseLoading extends CourseState {}

class EnrolledCoursesLoaded extends CourseState {
  final List<Course> courses;
  const EnrolledCoursesLoaded(this.courses);

  @override
  List<Object?> get props => [courses];
}

class CourseDetailsLoaded extends CourseState {
  final Course course;
  const CourseDetailsLoaded(this.course);

  @override
  List<Object?> get props => [course];
}

class CourseError extends CourseState {
  final String message;
  const CourseError(this.message);

  @override
  List<Object?> get props => [message];
}

// --- BLOC ---
class CourseBloc extends Bloc<CourseEvent, CourseState> {
  final CourseRepository repository;

  CourseBloc({required this.repository}) : super(CourseInitial()) {
    on<LoadEnrolledCourses>(_onLoadEnrolledCourses);
    on<LoadCourseDetails>(_onLoadCourseDetails);
  }

  Future<void> _onLoadEnrolledCourses(LoadEnrolledCourses event, Emitter<CourseState> emit) async {
    emit(CourseLoading());
    try {
      final courses = await repository.getEnrolledCourses();
      emit(EnrolledCoursesLoaded(courses));
    } catch (e) {
      emit(CourseError(e.toString()));
    }
  }

  Future<void> _onLoadCourseDetails(LoadCourseDetails event, Emitter<CourseState> emit) async {
    emit(CourseLoading());
    try {
      final course = await repository.getCourseDetails(event.courseId);
      emit(CourseDetailsLoaded(course));
    } catch (e) {
      emit(CourseError(e.toString()));
    }
  }
}
