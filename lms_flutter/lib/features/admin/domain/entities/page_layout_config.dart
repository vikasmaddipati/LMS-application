import 'package:equatable/equatable.dart';

class PageLayoutConfig extends Equatable {
  final String tenantId;
  final Map<String, dynamic> config;

  const PageLayoutConfig({
    required this.tenantId,
    required this.config,
  });

  @override
  List<Object?> get props => [tenantId, config];
}
