import 'dart:io';

import 'package:flutter/material.dart';
import 'package:frontend_boolap/services/arena_service.dart';
import 'package:image_picker/image_picker.dart';

class ArenaManagementScreen extends StatefulWidget {
  const ArenaManagementScreen({Key? key}) : super(key: key);

  @override
  State<ArenaManagementScreen> createState() => _ArenaManagementScreenState();
}

class _ArenaManagementScreenState extends State<ArenaManagementScreen> {
  late Future<List<Arena>> _arenasFuture;
  final ArenaApiService _arenaApiService = ArenaApiService();
  final String _baseUrl = 'http://172.20.10.2:3000';

  @override
  void initState() {
    super.initState();
    _refreshArenas();
  }

  void _refreshArenas() {
    setState(() {
      _arenasFuture = _arenaApiService.getAllArenas();
    });
  }

  Future<void> _pickImage(Function(File) onImagePicked) async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(source: ImageSource.gallery);
    if (pickedFile != null) {
      onImagePicked(File(pickedFile.path));
    }
  }

  void _showArenaFormDialog({Arena? arena}) {
    final _formKey = GlobalKey<FormState>();
    final _numberController = TextEditingController(
      text: arena?.number.toString(),
    );
    final _priceController = TextEditingController(
      text: arena?.price.toString(),
    );
    File? _imageFile;
    String _status = arena?.status == 1 ? 'Available' : 'Unavailable';

    showDialog(
      context: context,
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setState) {
            return AlertDialog(
              title: Text(arena == null ? 'Add Arena' : 'Edit Arena'),
              content: Form(
                key: _formKey,
                child: SingleChildScrollView(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      TextFormField(
                        controller: _numberController,
                        decoration: const InputDecoration(
                          labelText: 'Nomor Lapangan',
                        ),
                        validator: (value) {
                          if (value == null || value.isEmpty) {
                            return 'Please enter a number';
                          }
                          return null;
                        },
                      ),
                      TextFormField(
                        controller: _priceController,
                        decoration: const InputDecoration(labelText: 'Harga'),
                        keyboardType: TextInputType.number,
                        validator: (value) {
                          if (value == null || value.isEmpty) {
                            return 'Please enter a price';
                          }
                          return null;
                        },
                      ),
                      const SizedBox(height: 16),
                      _imageFile == null
                          ? (arena?.image != null
                                ? Image.network(
                                    '$_baseUrl/${arena!.image}',
                                    height: 100,
                                  )
                                : const Text('No image selected.'))
                          : Image.file(_imageFile!, height: 100),
                      TextButton.icon(
                        icon: const Icon(Icons.image),
                        label: const Text('Pilih Gambar'),
                        onPressed: () async {
                          await _pickImage((image) {
                            setState(() {
                              _imageFile = image;
                            });
                          });
                        },
                      ),
                      DropdownButtonFormField<String>(
                        value: _status,
                        decoration: const InputDecoration(labelText: 'Status'),
                        items: ['Available', 'Unavailable']
                            .map(
                              (status) => DropdownMenuItem(
                                value: status,
                                child: Text(status),
                              ),
                            )
                            .toList(),
                        onChanged: (value) {
                          if (value != null) {
                            _status = value;
                          }
                        },
                      ),
                    ],
                  ),
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('Cancel'),
                ),
                ElevatedButton(
                  onPressed: () async {
                    if (_formKey.currentState!.validate()) {
                      try {
                        if (arena == null) {
                          if (_imageFile == null) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text('Please select an image'),
                              ),
                            );
                            return;
                          }
                          await _arenaApiService.addArena(
                            _numberController.text,
                            _priceController.text,
                            _status,
                            _imageFile!,
                          );
                        } else {
                          await _arenaApiService.updateArena(
                            arena.id,
                            _numberController.text,
                            _priceController.text,
                            _status,
                            imageFile: _imageFile,
                          );
                        }
                        _refreshArenas();
                        Navigator.pop(context);
                      } catch (e) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Failed to save arena: $e')),
                        );
                      }
                    }
                  },
                  child: const Text('Save'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: const Color(0xFF3E5C7A),
        iconTheme: const IconThemeData(color: Colors.white),
        title: const Text(
          'Arena Management',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
      ),
      body: FutureBuilder<List<Arena>>(
        future: _arenasFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          } else if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('No arenas found.'));
          } else {
            final arenas = snapshot.data!;
            return ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: arenas.length,
              itemBuilder: (context, index) {
                final arena = arenas[index];
                return _buildArenaCard(arena);
              },
            );
          }
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showArenaFormDialog(),
        backgroundColor: const Color(0xFF3E5C7A),
        child: const Icon(
          Icons.add,
          color: Colors.white,
          size: 30,
        ),
      ),
    );
  }

  Widget _buildArenaCard(Arena arena) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            spreadRadius: 2,
            blurRadius: 5,
          ),
        ],
      ),
      child: Row(
        children: [
          Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(8),
            ),
            child: Image.network(
              '$_baseUrl/${arena.image}',
              width: 80,
              height: 80,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) {
                return const Icon(Icons.stadium, size: 40, color: Colors.grey);
              },
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Lapangan ${arena.number}',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Rp ${arena.price} / Jam',
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF3E5C7A),
                  ),
                ),
                const SizedBox(height: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: arena.status == 1
                        ? Colors.green.withOpacity(0.1)
                        : Colors.red.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    arena.status == 1 ? 'Available' : 'Unavailable',
                    style: TextStyle(
                      color: arena.status == 1 ? Colors.green : Colors.red,
                      fontWeight: FontWeight.bold,
                      fontSize: 12,
                    ),
                  ),
                ),
              ],
            ),
          ),
          Column(
            children: [
              IconButton(
                icon: const Icon(Icons.edit),
                color: Colors.blue,
                onPressed: () => _showArenaFormDialog(arena: arena),
              ),
              IconButton(
                icon: const Icon(Icons.delete),
                color: Colors.red,
                onPressed: () {
                  showDialog(
                    context: context,
                    builder: (context) => AlertDialog(
                      title: const Text('Delete Arena'),
                      content: Text(
                        'Are you sure you want to delete Lapangan ${arena.number}?',
                      ),
                      actions: [
                        TextButton(
                          onPressed: () => Navigator.pop(context),
                          child: const Text('Cancel'),
                        ),
                        ElevatedButton(
                          onPressed: () async {
                            try {
                              await _arenaApiService.deleteArena(arena.id);
                              _refreshArenas();
                              Navigator.pop(context);
                            } catch (e) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: Text('Failed to delete arena: $e'),
                                ),
                              );
                            }
                          },
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.red,
                          ),
                          child: const Text('Delete'),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ],
          ),
        ],
      ),
    );
  }
}
