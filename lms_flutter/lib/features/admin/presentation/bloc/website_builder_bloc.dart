import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/repositories/admin_repository.dart';
import '../../domain/entities/page_layout_config.dart';

// --- EVENTS ---
abstract class WebsiteBuilderEvent extends Equatable {
  const WebsiteBuilderEvent();
  @override
  List<Object?> get props => [];
}

class LoadTenantPageConfig extends WebsiteBuilderEvent {
  final String tenantId;
  const LoadTenantPageConfig(this.tenantId);
  @override
  List<Object?> get props => [tenantId];
}

class UpdateHeroSection extends WebsiteBuilderEvent {
  final String title;
  final String subtitle;
  final String ctaText;

  const UpdateHeroSection({
    required this.title,
    required this.subtitle,
    required this.ctaText,
  });

  @override
  List<Object?> get props => [title, subtitle, ctaText];
}

class SavePageConfig extends WebsiteBuilderEvent {}

// --- STATES ---
abstract class WebsiteBuilderState extends Equatable {
  const WebsiteBuilderState();
  @override
  List<Object?> get props => [];
}

class WebsiteBuilderInitial extends WebsiteBuilderState {}
class WebsiteBuilderLoading extends WebsiteBuilderState {}

class WebsiteBuilderLoaded extends WebsiteBuilderState {
  final String tenantId;
  final Map<String, dynamic> pageConfig;
  final bool isDirty;

  const WebsiteBuilderLoaded({
    required this.tenantId,
    required this.pageConfig,
    this.isDirty = false,
  });

  WebsiteBuilderLoaded copyWith({
    String? tenantId,
    Map<String, dynamic>? pageConfig,
    bool? isDirty,
  }) {
    return WebsiteBuilderLoaded(
      tenantId: tenantId ?? this.tenantId,
      pageConfig: pageConfig ?? this.pageConfig,
      isDirty: isDirty ?? this.isDirty,
    );
  }

  @override
  List<Object?> get props => [tenantId, pageConfig, isDirty];
}

class WebsiteBuilderSaved extends WebsiteBuilderState {}

class WebsiteBuilderError extends WebsiteBuilderState {
  final String message;
  const WebsiteBuilderError(this.message);

  @override
  List<Object?> get props => [message];
}

// --- BLOC ---
class WebsiteBuilderBloc extends Bloc<WebsiteBuilderEvent, WebsiteBuilderState> {
  final AdminRepository repository;

  WebsiteBuilderBloc({required this.repository}) : super(WebsiteBuilderInitial()) {
    on<LoadTenantPageConfig>(_onLoadTenantPageConfig);
    on<UpdateHeroSection>(_onUpdateHeroSection);
    on<SavePageConfig>(_onSavePageConfig);
  }

  Future<void> _onLoadTenantPageConfig(LoadTenantPageConfig event, Emitter<WebsiteBuilderState> emit) async {
    emit(WebsiteBuilderLoading());
    try {
      final config = await repository.getTenantPageConfig(event.tenantId);
      emit(WebsiteBuilderLoaded(
        tenantId: event.tenantId,
        pageConfig: config.config,
        isDirty: false,
      ));
    } catch (e) {
      emit(WebsiteBuilderError('Failed to load config: $e'));
    }
  }

  void _onUpdateHeroSection(UpdateHeroSection event, Emitter<WebsiteBuilderState> emit) {
    if (state is WebsiteBuilderLoaded) {
      final current = state as WebsiteBuilderLoaded;
      
      final updatedConfig = Map<String, dynamic>.from(current.pageConfig);
      
      // Update nested hero config
      updatedConfig['hero'] = {
        'title': event.title,
        'subtitle': event.subtitle,
        'ctaText': event.ctaText,
      };

      emit(current.copyWith(
        pageConfig: updatedConfig,
        isDirty: true, // Mark as dirty for the Save button state
      ));
    }
  }

  Future<void> _onSavePageConfig(SavePageConfig event, Emitter<WebsiteBuilderState> emit) async {
    if (state is WebsiteBuilderLoaded) {
      final current = state as WebsiteBuilderLoaded;
      emit(WebsiteBuilderLoading());
      
      try {
        final payload = PageLayoutConfig(
          tenantId: current.tenantId,
          config: current.pageConfig,
        );
        
        await repository.saveTenantPageConfig(payload);
        
        // Re-emit loaded but clean
        emit(WebsiteBuilderLoaded(
          tenantId: current.tenantId,
          pageConfig: current.pageConfig,
          isDirty: false,
        ));
        
        // Temporarily emit saved to show a snackbar in UI, then revert to Loaded
        // emit(WebsiteBuilderSaved()); // Depends on UI handling
      } catch (e) {
        emit(WebsiteBuilderError('Failed to save config: $e'));
      }
    }
  }
}
