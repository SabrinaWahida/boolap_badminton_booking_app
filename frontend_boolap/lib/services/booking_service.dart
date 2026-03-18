import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:frontend_boolap/services/auth_service.dart';
import 'package:intl/intl.dart';

class Booking {
  final int id;
  final int arenaId;
  final int arenaNumber;
  final int userId;
  final String userName;
  final String userEmail;
  final DateTime timeFrom;
  final DateTime timeTo;
  final int grandTotal;
  final int status;
  final int totalHours;

  Booking({
    required this.id,
    required this.arenaId,
    required this.arenaNumber,
    required this.userId,
    required this.userName,
    required this.userEmail,
    required this.timeFrom,
    required this.timeTo,
    required this.grandTotal,
    required this.status,
    required this.totalHours,
  });

  factory Booking.fromJson(Map<String, dynamic> json) {
    return Booking(
      id: json['id'],
      arenaId: json['arena_id'],
      arenaNumber: json['arena_number'],
      userId: json['user_id'],
      userName: json['user_name'],
      userEmail: json['user_email'],
      timeFrom: DateTime.parse(json['time_from']),
      timeTo: DateTime.parse(json['time_to']),
      grandTotal: json['grand_total'],
      status: json['status'],
      totalHours: json['total_hours'],
    );
  }
}

class BookingApiService {
  final String _baseUrl = 'http://172.20.10.2:3000/api';
  final AuthService _authService = AuthService();

  Future<List<Booking>> getAllBookings() async {
    final token = await _authService.getToken();
    final response = await http.get(
      Uri.parse('$_baseUrl/admin/bookings'),
      headers: <String, String>{
        'Authorization': 'Bearer $token',
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      final List<dynamic> bookingsJson = data['data'];
      return bookingsJson.map((json) => Booking.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load bookings');
    }
  }

  Future<void> updateBooking(int id, int arenaId, DateTime timeFrom,
      DateTime timeTo, int status) async {
    final token = await _authService.getToken();
    final DateFormat formatter = DateFormat("yyyy-MM-dd'T'HH:mm:ss");
    final response = await http.put(
      Uri.parse('$_baseUrl/admin/bookings/$id'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, dynamic>{
        'arena_id': arenaId,
        'time_from': formatter.format(timeFrom),
        'time_to': formatter.format(timeTo),
        'status': status,
      }),
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to update booking');
    }
  }

  Future<void> addBooking(int arenaId, DateTime timeFrom, DateTime timeTo) async {
    final token = await _authService.getToken();
    final DateFormat formatter = DateFormat("yyyy-MM-dd'T'HH:mm:ss");
    final response = await http.post(
      Uri.parse('$_baseUrl/bookings'),
      headers: <String, String>{
        'Content-Type': 'application/json; charset=UTF-8',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode(<String, dynamic>{
        'arena_id': arenaId,
        'time_from': formatter.format(timeFrom),
        'time_to': formatter.format(timeTo),
      }),
    );

    if (response.statusCode != 201) {
      throw Exception('Failed to add booking');
    }
  }

  Future<void> approveBooking(int id, int arenaId, DateTime timeFrom,
      DateTime timeTo) async {
    await updateBooking(id, arenaId, timeFrom, timeTo, 1); // 1 for Success
  }

  Future<void> rejectBooking(int id, int arenaId, DateTime timeFrom,
      DateTime timeTo) async {
    await updateBooking(id, arenaId, timeFrom, timeTo, 2); // 2 for Cancelled
  }

  Future<void> deleteBooking(int id) async {
    final token = await _authService.getToken();
    final response = await http.delete(
      Uri.parse('$_baseUrl/admin/bookings/$id'),
      headers: <String, String>{
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to delete booking');
    }
  }
}