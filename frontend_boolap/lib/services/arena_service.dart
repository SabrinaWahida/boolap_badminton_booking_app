import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import 'package:frontend_boolap/services/auth_service.dart';

class Arena {
  final int id;
  final int number;
  final int price;
  final String image;
  final int status;

  Arena({
    required this.id,
    required this.number,
    required this.price,
    required this.image,
    required this.status,
  });

  factory Arena.fromJson(Map<String, dynamic> json) {
    return Arena(
      id: json['id'],
      number: json['number'] is String ? int.parse(json['number']) : json['number'],
      price: json['price'] is String ? int.parse(json['price']) : json['price'],
      image: json['image'],
      status: json['status'] is String ? int.parse(json['status']) : json['status'],
    );
  }
}

class ArenaApiService {
  final String _baseUrl = 'http://172.20.10.2:3000/api';
  final AuthService _authService = AuthService();

  Future<List<Arena>> getAllArenas() async {
    final token = await _authService.getToken();
    final response = await http.get(
      Uri.parse('$_baseUrl/arenas'),
      headers: <String, String>{
        'Authorization': 'Bearer $token',
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      final List<dynamic> arenasJson = data['data'];
      return arenasJson.map((json) => Arena.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load arenas');
    }
  }

  Future<Arena> addArena(
      String number, String price, String status, File imageFile) async {
    final token = await _authService.getToken();
    final request = http.MultipartRequest(
      'POST',
      Uri.parse('$_baseUrl/admin/arenas'),
    );
    request.headers['Authorization'] = 'Bearer $token';
    request.fields['number'] = number;
    request.fields['price'] = price;
    request.fields['status'] = status == 'Available' ? '1' : '0';
    request.files.add(
      await http.MultipartFile.fromPath(
        'image',
        imageFile.path,
      ),
    );

    final response = await request.send();

    if (response.statusCode == 201) {
      final responseBody = await response.stream.bytesToString();
      final data = jsonDecode(responseBody);
      return Arena.fromJson(data['data']);
    } else {
      throw Exception('Failed to add arena');
    }
  }

  Future<void> updateArena(int id, String number, String price, String status,
      {File? imageFile}) async {
    final token = await _authService.getToken();
    final request = http.MultipartRequest(
      'PUT',
      Uri.parse('$_baseUrl/admin/arenas/$id'),
    );
    request.headers['Authorization'] = 'Bearer $token';
    request.fields['number'] = number;
    request.fields['price'] = price;
    request.fields['status'] = status == 'Available' ? '1' : '0';

    if (imageFile != null) {
      request.files.add(
        await http.MultipartFile.fromPath(
          'image',
          imageFile.path,
        ),
      );
    }

    final response = await request.send();

    if (response.statusCode != 200) {
      final responseBody = await response.stream.bytesToString();
      print('Failed to update arena. Status code: ${response.statusCode}, Body: $responseBody');
      throw Exception('Failed to update arena');
    }
  }

  Future<void> deleteArena(int id) async {
    final token = await _authService.getToken();
    final response = await http.delete(
      Uri.parse('$_baseUrl/admin/arenas/$id'),
      headers: <String, String>{
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to delete arena');
    }
  }
}