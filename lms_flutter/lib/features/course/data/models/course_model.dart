import '../entities/course.dart';

class CourseModel extends Course {
  const CourseModel({
    required String id,
    required String title,
    required String description,
    required String thumbnailUrl,
    required double price,
  }) : super(
          id: id,
          title: title,
          description: description,
          thumbnailUrl: thumbnailUrl,
          price: price,
        );

  factory CourseModel.fromJson(Map<String, dynamic> json) {
    return CourseModel(
      id: json['id'],
      title: json['title'],
      description: json['description'] ?? '',
      thumbnailUrl: json['thumbnailUrl'] ?? '',
      price: (json['price'] as num).toDouble(),
    );
  }
}
