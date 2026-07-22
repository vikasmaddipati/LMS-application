import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';
import 'package:dio/dio.dart';

// --- Events ---
abstract class SpacedRepetitionEvent extends Equatable {
  @override
  List<Object?> get props => [];
}

class LoadDeckCards extends SpacedRepetitionEvent {
  final String deckId;
  LoadDeckCards(this.deckId);

  @override
  List<Object?> get props => [deckId];
}

class SubmitCardRating extends SpacedRepetitionEvent {
  final String cardId;
  final int quality; // 0 to 5

  SubmitCardRating({required this.cardId, required this.quality});

  @override
  List<Object?> get props => [cardId, quality];
}

// --- States ---
abstract class SpacedRepetitionState extends Equatable {
  @override
  List<Object?> get props => [];
}

class SpacedRepetitionInitial extends SpacedRepetitionState {}
class DeckLoading extends SpacedRepetitionState {}
class DeckLoaded extends SpacedRepetitionState {
  final List<dynamic> cards;
  final int currentIndex;

  DeckLoaded({required this.cards, this.currentIndex = 0});

  @override
  List<Object?> get props => [cards, currentIndex];
}
class DeckCompleted extends SpacedRepetitionState {}
class SpacedRepetitionError extends SpacedRepetitionState {
  final String message;
  SpacedRepetitionError(this.message);
}

// --- BLoC Implementation ---
class SpacedRepetitionBloc extends Bloc<SpacedRepetitionEvent, SpacedRepetitionState> {
  final Dio dio;

  SpacedRepetitionBloc({required this.dio}) : super(SpacedRepetitionInitial()) {
    on<LoadDeckCards>(_onLoadDeckCards);
    on<SubmitCardRating>(_onSubmitCardRating);
  }

  Future<void> _onLoadDeckCards(
    LoadDeckCards event,
    Emitter<SpacedRepetitionState> emit,
  ) async {
    emit(DeckLoading());
    try {
      final response = await dio.get('/api/v1/learning/decks/${event.deckId}');
      final cards = response.data['cards'] as List;
      if (cards.isEmpty) {
        emit(DeckCompleted());
      } else {
        emit(DeckLoaded(cards: cards, currentIndex: 0));
      }
    } catch (e) {
      emit(SpacedRepetitionError('Failed to load flashcard deck.'));
    }
  }

  Future<void> _onSubmitCardRating(
    SubmitCardRating event,
    Emitter<SpacedRepetitionState> emit,
  ) async {
    if (state is DeckLoaded) {
      final currentState = state as DeckLoaded;
      try {
        // Fire rating payload to NestJS SM-2 backend
        await dio.post(
          '/api/v1/learning/flashcards/${event.cardId}/review',
          data: {'quality': event.quality},
        );

        final nextIndex = currentState.currentIndex + 1;
        if (nextIndex >= currentState.cards.length) {
          emit(DeckCompleted());
        } else {
          emit(DeckLoaded(
            cards: currentState.cards,
            currentIndex: nextIndex,
          ));
        }
      } catch (e) {
        emit(SpacedRepetitionError('Failed to record recall rating.'));
      }
    }
  }
}
