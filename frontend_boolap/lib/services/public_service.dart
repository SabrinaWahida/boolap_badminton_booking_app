import 'dart:convert';
import 'package:http/http.dart' as http;

class PublicBooking {
  final int id;
  final int arenaId;
  final int arenaNumber;
  final DateTime timeFrom;
  final DateTime timeTo;
  final int status;
  final int totalHours;

  PublicBooking({
    required this.id,
    required this.arenaId,
    required this.arenaNumber,
    required this.timeFrom,
    required this.timeTo,
    required this.status,
    required this.totalHours,
  });

  factory PublicBooking.fromJson(Map<String, dynamic> json) {
    return PublicBooking(
      id: json['id'],
      arenaId: json['arena_id'],
      arenaNumber: json['arena_number'],
      timeFrom: DateTime.parse(json['time_from']),
      timeTo: DateTime.parse(json['time_to']),
      status: json['status'],
      totalHours: json['total_hours'],
    );
  }
}

class PublicArena {
  final int id;
  final int number;
  final int price;
  final String image;
  final int status;

  PublicArena({
    required this.id,
    required this.number,
    required this.price,
    required this.image,
    required this.status,
  });

  factory PublicArena.fromJson(Map<String, dynamic> json) {
    return PublicArena(
      id: json['id'],
      number: json['number'],
      price: json['price'],
      image: json['image'],
      status: json['status'],
    );
  }
}

class PublicApiService {
  final String _baseUrl = 'http://172.20.10.2:3000/api';

  Future<List<PublicBooking>> getPublicBookings() async {
    final response = await http.get(
      Uri.parse('$_baseUrl/public/bookings'),
      headers: <String, String>{
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      final List<dynamic> bookingsJson = data['data'];
      return bookingsJson
          .map((json) => PublicBooking.fromJson(json))
          .where((booking) => booking.status == 1)
          .toList();
    } else {
      throw Exception('Failed to load public bookings');
    }
  }

  Future<List<PublicArena>> getPublicArenas() async {
    final response = await http.get(
      Uri.parse('$_baseUrl/arenas'),
      headers: <String, String>{
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      final List<dynamic> arenasJson = data['data'];
      return arenasJson.map((json) => PublicArena.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load public arenas');
    }
  }
}
