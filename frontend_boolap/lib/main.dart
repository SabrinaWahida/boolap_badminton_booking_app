import 'package:flutter/material.dart';
import 'package:frontend_boolap/admin_screen.dart';
import 'package:frontend_boolap/beranda_screen.dart';
import 'package:frontend_boolap/detail_booking_screen.dart';
import 'package:frontend_boolap/login_screen.dart';
import 'package:frontend_boolap/profile_user_screen.dart';
import 'package:frontend_boolap/register_screen.dart';
import 'package:frontend_boolap/splash_screen.dart';

void main() {
  runApp(const BodlapApp());
}

class BodlapApp extends StatelessWidget {
  const BodlapApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'BODLAP',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primarySwatch: Colors.blue,
        scaffoldBackgroundColor: Colors.grey[100],
      ),
      initialRoute: '/',
      routes: {
        '/': (context) => const SplashScreen(),
        '/main': (context) => const MainScreen(),
        '/register': (context) => const RegisterScreen(),
        '/admin': (context) => const AdminDashboard(),
        '/detail-booking': (context) => const DetailBookingScreen(),
      },
    );
  }
}

class MainScreen extends StatefulWidget {
  const MainScreen({Key? key}) : super(key: key);

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _currentIndex = 0;
  final PageController _pageController = PageController();
  bool _isLoggedIn = false;

  void _login() {
    setState(() {
      _isLoggedIn = true;
      _pageController.jumpToPage(0); // Go to home after login
    });
  }

  void _logout() {
    setState(() {
      _isLoggedIn = false;
      _pageController.jumpToPage(1); // Go to login after logout
    });
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: PageView(
        controller: _pageController,
        onPageChanged: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        children: [
          const BerandaScreen(),
          _isLoggedIn
              ? ProfileUserScreen(onLogout: _logout)
              : LoginScreen(onLoginSuccess: _login),
        ],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) {
          _pageController.jumpToPage(index);
        },
        items: [
          const BottomNavigationBarItem(
            icon: Icon(Icons.home),
            label: 'Beranda',
          ),
          _isLoggedIn
              ? const BottomNavigationBarItem(
                  icon: Icon(Icons.person),
                  label: 'Profile',
                )
              : const BottomNavigationBarItem(
                  icon: Icon(Icons.login),
                  label: 'Login',
                ),
        ],
      ),
    );
  }
}