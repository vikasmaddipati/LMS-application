import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../course/domain/entities/course.dart';

// --- EVENTS ---
abstract class CartEvent extends Equatable {
  const CartEvent();
  @override
  List<Object?> get props => [];
}

class AddToCart extends CartEvent {
  final Course course;
  const AddToCart(this.course);
  @override
  List<Object?> get props => [course];
}

class RemoveFromCart extends CartEvent {
  final String courseId;
  const RemoveFromCart(this.courseId);
  @override
  List<Object?> get props => [courseId];
}

class ApplyCoupon extends CartEvent {
  final String couponCode;
  const ApplyCoupon(this.couponCode);
  @override
  List<Object?> get props => [couponCode];
}

class CheckoutCart extends CartEvent {}

// --- STATES ---
class CartState extends Equatable {
  final List<Course> items;
  final double totalAmount;
  final String? appliedCoupon;
  final double discountAmount;
  final bool isProcessing;
  final String? errorMessage;
  final bool checkoutSuccess;

  const CartState({
    this.items = const [],
    this.totalAmount = 0.0,
    this.appliedCoupon,
    this.discountAmount = 0.0,
    this.isProcessing = false,
    this.errorMessage,
    this.checkoutSuccess = false,
  });

  CartState copyWith({
    List<Course>? items,
    double? totalAmount,
    String? appliedCoupon,
    double? discountAmount,
    bool? isProcessing,
    String? errorMessage,
    bool? checkoutSuccess,
  }) {
    return CartState(
      items: items ?? this.items,
      totalAmount: totalAmount ?? this.totalAmount,
      appliedCoupon: appliedCoupon ?? this.appliedCoupon,
      discountAmount: discountAmount ?? this.discountAmount,
      isProcessing: isProcessing ?? this.isProcessing,
      errorMessage: errorMessage,
      checkoutSuccess: checkoutSuccess ?? this.checkoutSuccess,
    );
  }

  @override
  List<Object?> get props => [
        items,
        totalAmount,
        appliedCoupon,
        discountAmount,
        isProcessing,
        errorMessage,
        checkoutSuccess
      ];
}

// --- BLOC ---
class CartBloc extends Bloc<CartEvent, CartState> {
  CartBloc() : super(const CartState()) {
    on<AddToCart>(_onAddToCart);
    on<RemoveFromCart>(_onRemoveFromCart);
    on<ApplyCoupon>(_onApplyCoupon);
    on<CheckoutCart>(_onCheckoutCart);
  }

  void _onAddToCart(AddToCart event, Emitter<CartState> emit) {
    final updatedItems = List<Course>.from(state.items);
    if (!updatedItems.any((c) => c.id == event.course.id)) {
      updatedItems.add(event.course);
    }
    emit(state.copyWith(
      items: updatedItems,
      totalAmount: _calculateTotal(updatedItems),
    ));
  }

  void _onRemoveFromCart(RemoveFromCart event, Emitter<CartState> emit) {
    final updatedItems = state.items.where((c) => c.id != event.courseId).toList();
    emit(state.copyWith(
      items: updatedItems,
      totalAmount: _calculateTotal(updatedItems),
    ));
  }

  Future<void> _onApplyCoupon(ApplyCoupon event, Emitter<CartState> emit) async {
    emit(state.copyWith(isProcessing: true));
    await Future.delayed(const Duration(milliseconds: 500)); // Simulate API call
    
    if (event.couponCode == 'DISCOUNT10') {
      emit(state.copyWith(
        appliedCoupon: event.couponCode,
        discountAmount: 10.0,
        isProcessing: false,
      ));
    } else {
      emit(state.copyWith(
        isProcessing: false,
        errorMessage: 'Invalid Coupon Code',
      ));
    }
  }

  Future<void> _onCheckoutCart(CheckoutCart event, Emitter<CartState> emit) async {
    emit(state.copyWith(isProcessing: true));
    
    // Here we would integrate with Razorpay or Stripe SDKs
    // e.g. final razorpay = Razorpay(); razorpay.open(options);
    
    await Future.delayed(const Duration(seconds: 2)); // Simulate payment processing

    emit(state.copyWith(
      isProcessing: false,
      checkoutSuccess: true,
      items: [], // Clear cart
      totalAmount: 0.0,
      appliedCoupon: null,
      discountAmount: 0.0,
    ));
  }

  double _calculateTotal(List<Course> items) {
    return items.fold(0.0, (sum, item) => sum + item.price);
  }
}
