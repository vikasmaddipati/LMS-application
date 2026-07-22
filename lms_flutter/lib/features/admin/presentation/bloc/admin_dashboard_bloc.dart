import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/repositories/admin_repository.dart';

// --- EVENTS ---
abstract class AdminDashboardEvent extends Equatable {
  const AdminDashboardEvent();
  @override
  List<Object?> get props => [];
}

class LoadDashboardMetrics extends AdminDashboardEvent {
  final String tenantId;
  const LoadDashboardMetrics(this.tenantId);
  @override
  List<Object?> get props => [tenantId];
}

// --- STATES ---
abstract class AdminDashboardState extends Equatable {
  const AdminDashboardState();
  @override
  List<Object?> get props => [];
}

class AdminDashboardInitial extends AdminDashboardState {}
class AdminDashboardLoading extends AdminDashboardState {}

class AdminDashboardLoaded extends AdminDashboardState {
  final Map<String, dynamic> metrics;
  
  const AdminDashboardLoaded(this.metrics);

  @override
  List<Object?> get props => [metrics];
}

class AdminDashboardError extends AdminDashboardState {
  final String message;
  const AdminDashboardError(this.message);

  @override
  List<Object?> get props => [message];
}

// --- BLOC ---
class AdminDashboardBloc extends Bloc<AdminDashboardEvent, AdminDashboardState> {
  final AdminRepository repository;

  AdminDashboardBloc({required this.repository}) : super(AdminDashboardInitial()) {
    on<LoadDashboardMetrics>(_onLoadDashboardMetrics);
  }

  Future<void> _onLoadDashboardMetrics(LoadDashboardMetrics event, Emitter<AdminDashboardState> emit) async {
    emit(AdminDashboardLoading());
    try {
      final metrics = await repository.getDashboardMetrics(event.tenantId);
      emit(AdminDashboardLoaded(metrics));
    } catch (e) {
      emit(AdminDashboardError(e.toString()));
    }
  }
}
