import 'package:equatable/equatable.dart';

class Course extends Equatable {
  final String id;
  final String title;
  final String description;
  final String thumbnailUrl;
  final double price;

  const Course({
    required this.id,
    required this.title,
    required this.description,
    required this.thumbnailUrl,
    required this.price,
  });

  @override
  List<Object?> get props => [id, title, description, thumbnailUrl, price];
}
