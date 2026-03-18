import 'package:flutter/material.dart';
import 'package:frontend_boolap/services/arena_service.dart';
import 'package:frontend_boolap/services/booking_service.dart';
import 'package:intl/intl.dart';

class BookingManagementScreen extends StatefulWidget {
  const BookingManagementScreen({Key? key}) : super(key: key);

  @override
  State<BookingManagementScreen> createState() =>
      _BookingManagementScreenState();
}

class _BookingManagementScreenState extends State<BookingManagementScreen> {
  late Future<List<Booking>> _bookingsFuture;
  late Future<List<Arena>> _arenasFuture;
  final BookingApiService _bookingApiService = BookingApiService();
  final ArenaApiService _arenaApiService = ArenaApiService();
  String _filterStatus = 'All';

  @override
  void initState() {
    super.initState();
    _refreshBookings();
    _arenasFuture = _arenaApiService.getAllArenas();
  }

  void _refreshBookings() {
    setState(() {
      _bookingsFuture = _bookingApiService.getAllBookings();
    });
  }

  String _getStatusText(int status) {
    switch (status) {
      case 0:
        return 'On Process';
      case 1:
        return 'Success';
      case 2:
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  }

  int _getStatusFromText(String status) {
    switch (status) {
      case 'On Process':
        return 0;
      case 'Success':
        return 1;
      case 'Cancelled':
        return 2;
      default:
        return -1;
    }
  }

  void _showBookingFormDialog({Booking? booking}) {
    final _formKey = GlobalKey<FormState>();
    int? _selectedArenaId = booking?.arenaId;
    DateTime _timeFrom = booking?.timeFrom ?? DateTime.now();
    DateTime _timeTo =
        booking?.timeTo ?? DateTime.now().add(const Duration(hours: 1));
    String _status = booking != null
        ? _getStatusText(booking.status)
        : 'On Process';

    showDialog(
      context: context,
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setState) {
            return AlertDialog(
              title: Text(booking == null ? 'Add Booking' : 'Edit Booking'),
              content: Form(
                key: _formKey,
                child: SingleChildScrollView(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      FutureBuilder<List<Arena>>(
                        future: _arenasFuture,
                        builder: (context, snapshot) {
                          if (snapshot.hasData) {
                            return DropdownButtonFormField<int>(
                              value: _selectedArenaId,
                              decoration: const InputDecoration(
                                labelText: 'Arena',
                              ),
                              items: snapshot.data!.map((arena) {
                                return DropdownMenuItem<int>(
                                  value: arena.id,
                                  child: Text('Arena ${arena.number}'),
                                );
                              }).toList(),
                              onChanged: (value) {
                                setState(() {
                                  _selectedArenaId = value;
                                });
                              },
                            );
                          } else if (snapshot.hasError) {
                            return Text('Error: ${snapshot.error}');
                          }
                          return const CircularProgressIndicator();
                        },
                      ),
                      ListTile(
                        title: Text(
                          'From: ${DateFormat.yMd().add_jm().format(_timeFrom)}',
                        ),
                        trailing: const Icon(Icons.calendar_today),
                        onTap: () async {
                          final date = await showDatePicker(
                            context: context,
                            initialDate: _timeFrom,
                            firstDate: DateTime(2000),
                            lastDate: DateTime(2101),
                          );
                          if (date != null) {
                            final time = await showTimePicker(
                              context: context,
                              initialTime: TimeOfDay.fromDateTime(_timeFrom),
                            );
                            if (time != null) {
                              setState(() {
                                _timeFrom = DateTime(
                                  date.year,
                                  date.month,
                                  date.day,
                                  time.hour,
                                  time.minute,
                                );
                              });
                            }
                          }
                        },
                      ),
                      ListTile(
                        title: Text(
                          'To: ${DateFormat.yMd().add_jm().format(_timeTo)}',
                        ),
                        trailing: const Icon(Icons.calendar_today),
                        onTap: () async {
                          final date = await showDatePicker(
                            context: context,
                            initialDate: _timeTo,
                            firstDate: DateTime(2000),
                            lastDate: DateTime(2101),
                          );
                          if (date != null) {
                            final time = await showTimePicker(
                              context: context,
                              initialTime: TimeOfDay.fromDateTime(_timeTo),
                            );
                            if (time != null) {
                              setState(() {
                                _timeTo = DateTime(
                                  date.year,
                                  date.month,
                                  date.day,
                                  time.hour,
                                  time.minute,
                                );
                              });
                            }
                          }
                        },
                      ),
                      if (booking != null)
                        DropdownButtonFormField<String>(
                          value: _status,
                          decoration: const InputDecoration(
                            labelText: 'Status',
                          ),
                          items: ['On Process', 'Success', 'Cancelled']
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
                        if (booking == null) {
                          if (_selectedArenaId != null) {
                            await _bookingApiService.addBooking(
                              _selectedArenaId!,
                              _timeFrom,
                              _timeTo,
                            );
                          }
                        } else {
                          if (_selectedArenaId != null) {
                            await _bookingApiService.updateBooking(
                              booking.id,
                              _selectedArenaId!,
                              _timeFrom,
                              _timeTo,
                              _getStatusFromText(_status),
                            );
                          }
                        }
                        _refreshBookings();
                        Navigator.pop(context);
                      } catch (e) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Failed to save booking: $e')),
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
          'Booking Management',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.filter_list),
            onPressed: () {
              _showFilterDialog();
            },
          ),
        ],
      ),
      body: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            color: Colors.grey[100],
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  _buildFilterChip('All'),
                  const SizedBox(width: 8),
                  _buildFilterChip('On Process'),
                  const SizedBox(width: 8),
                  _buildFilterChip('Success'),
                  const SizedBox(width: 8),
                  _buildFilterChip('Cancelled'),
                ],
              ),
            ),
          ),
          Expanded(
            child: FutureBuilder<List<Booking>>(
              future: _bookingsFuture,
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const Center(child: CircularProgressIndicator());
                } else if (snapshot.hasError) {
                  return Center(child: Text('Error: ${snapshot.error}'));
                } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
                  return const Center(child: Text('No bookings found.'));
                } else {
                  final bookings = snapshot.data!;
                  final filteredBookings = _filterStatus == 'All'
                      ? bookings
                      : bookings
                            .where(
                              (b) => _getStatusText(b.status) == _filterStatus,
                            )
                            .toList();
                  return ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: filteredBookings.length,
                    itemBuilder: (context, index) {
                      final booking = filteredBookings[index];
                      return _buildBookingCard(booking);
                    },
                  );
                }
              },
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showBookingFormDialog(),
        backgroundColor: const Color(0xFF3E5C7A),
        child: const Icon(Icons.add, color: Colors.white, size: 30),
      ),
    );
  }

  Widget _buildFilterChip(String label) {
    final isSelected = _filterStatus == label;
    return GestureDetector(
      onTap: () {
        setState(() {
          _filterStatus = label;
        });
      },
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFF3E5C7A) : Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? const Color(0xFF3E5C7A) : Colors.grey[300]!,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? Colors.white : Colors.grey[700],
            fontWeight: FontWeight.bold,
            fontSize: 12,
          ),
        ),
      ),
    );
  }

  Widget _buildBookingCard(Booking booking) {
    final statusText = _getStatusText(booking.status);
    Color statusColor;
    switch (statusText) {
      case 'On Process':
        statusColor = Colors.orange;
        break;
      case 'Success':
        statusColor = Colors.green;
        break;
      case 'Cancelled':
        statusColor = Colors.red;
        break;
      default:
        statusColor = Colors.grey;
    }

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
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Booking ID: ${booking.id}',
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: statusColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  statusText,
                  style: TextStyle(
                    color: statusColor,
                    fontWeight: FontWeight.bold,
                    fontSize: 12,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              const Icon(Icons.person, size: 16, color: Colors.grey),
              const SizedBox(width: 8),
              Expanded(child: Text(booking.userName)),
            ],
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              const Icon(Icons.stadium, size: 16, color: Colors.grey),
              const SizedBox(width: 8),
              Expanded(child: Text('Arena ${booking.arenaNumber}')),
            ],
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              const Icon(Icons.access_time, size: 16, color: Colors.grey),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  '${DateFormat.yMd().add_jm().format(booking.timeFrom)} - ${DateFormat.yMd().add_jm().format(booking.timeTo)} (${booking.totalHours} Jam)',
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              const Icon(Icons.attach_money, size: 16, color: Colors.grey),
              const SizedBox(width: 8),
              Expanded(
                child: Text('Rp ${booking.grandTotal.toStringAsFixed(0)}'),
              ),
            ],
          ),
          if (statusText == 'On Process') ...[
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: ElevatedButton(
                    onPressed: () async {
                      try {
                        await _bookingApiService.updateBooking(
                          booking.id,
                          booking.arenaId,
                          booking.timeFrom,
                          booking.timeTo,
                          _getStatusFromText('Success'),
                        );
                        _refreshBookings();
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Booking approved')),
                        );
                      } catch (e) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text('Failed to approve booking: $e'),
                          ),
                        );
                      }
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.green,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                    ),
                    child: const Text(
                      'Approve',
                      style: TextStyle(color: Colors.white),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton(
                    onPressed: () async {
                      try {
                        await _bookingApiService.updateBooking(
                          booking.id,
                          booking.arenaId,
                          booking.timeFrom,
                          booking.timeTo,
                          _getStatusFromText('Cancelled'),
                        );
                        _refreshBookings();
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Booking rejected')),
                        );
                      } catch (e) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text('Failed to reject booking: $e'),
                          ),
                        );
                      }
                    },
                    style: OutlinedButton.styleFrom(
                      side: const BorderSide(color: Colors.red),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                    ),
                    child: const Text(
                      'Reject',
                      style: TextStyle(color: Colors.red),
                    ),
                  ),
                ),
              ],
            ),
          ],
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: ElevatedButton(
                  onPressed: () => _showBookingFormDialog(booking: booking),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.blue,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                  child: const Text(
                    'Edit',
                    style: TextStyle(color: Colors.white),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: OutlinedButton(
                  onPressed: () {
                    showDialog(
                      context: context,
                      builder: (context) => AlertDialog(
                        title: const Text('Delete Booking'),
                        content: Text(
                          'Are you sure you want to delete booking ${booking.id}?',
                        ),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(context),
                            child: const Text('Cancel'),
                          ),
                          ElevatedButton(
                            onPressed: () async {
                              try {
                                await _bookingApiService.deleteBooking(
                                  booking.id,
                                );
                                _refreshBookings();
                                Navigator.pop(context);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text('Booking deleted'),
                                  ),
                                );
                              } catch (e) {
                                Navigator.pop(context);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text(
                                      'Failed to delete booking: $e',
                                    ),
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
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: Colors.red),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                  child: const Text(
                    'Delete',
                    style: TextStyle(color: Colors.red),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  void _showFilterDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Filter Booking'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              title: const Text('All'),
              onTap: () {
                setState(() {
                  _filterStatus = 'All';
                });
                Navigator.pop(context);
              },
            ),
            ListTile(
              title: const Text('On Process'),
              onTap: () {
                setState(() {
                  _filterStatus = 'On Process';
                });
                Navigator.pop(context);
              },
            ),
            ListTile(
              title: const Text('Success'),
              onTap: () {
                setState(() {
                  _filterStatus = 'Success';
                });
                Navigator.pop(context);
              },
            ),
            ListTile(
              title: const Text('Cancelled'),
              onTap: () {
                setState(() {
                  _filterStatus = 'Cancelled';
                });
                Navigator.pop(context);
              },
            ),
          ],
        ),
      ),
    );
  }
}
