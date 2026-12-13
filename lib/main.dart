import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

// Скопируй эти значения из своего js/firebase-config.js на GitHub
const firebaseWebOptions = FirebaseOptions(
  apiKey: 'AIzaSyCYb_5kWjfhznkRg9-x3Aat3mjBnhO1QGo',
  authDomain: 'dota-esports-135fd.firebaseapp.com',
  projectId: 'dota-esports-135fd',
  storageBucket: 'dota-esports-135fd.firebasestorage.app',
  messagingSenderId: '1063609644101',
  appId: '1:1063609644101:web:b91c1496a0a78bc08edf2c',
);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: firebaseWebOptions);
  runApp(const DotaFlutterAuthApp());
}

class DotaFlutterAuthApp extends StatelessWidget {
  const DotaFlutterAuthApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Dota 2 Flutter Auth',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF14100F),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFFCF5C52),
          secondary: Color(0xFFDF6F65),
          surface: Color(0xFF1D1615),
        ),
      ),
      home: const AuthScreen(),
    );
  }
}

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  String? _errorMessage;
  bool _isLoading = false;

  Future<void> _signIn(AuthProvider provider) async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });
    try {
      await FirebaseAuth.instance.signInWithPopup(provider);
    } on FirebaseAuthException catch (e) {
      setState(() => _errorMessage = '${e.code}: ${e.message}');
    } catch (e) {
      setState(() => _errorMessage = e.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _signOut() async {
    setState(() => _errorMessage = null);
    await FirebaseAuth.instance.signOut();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Container(
            constraints: const BoxConstraints(maxWidth: 440),
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: const Color(0xFF1D1615),
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFF573F3C)),
            ),
            child: StreamBuilder<User?>(
              stream: FirebaseAuth.instance.authStateChanges(),
              builder: (context, snapshot) {
                final user = snapshot.data;

                return Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Icon(
                      Icons.shield_outlined,
                      size: 46,
                      color: Color(0xFFDF6F65),
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Dota 2 Flutter Auth',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                        color: Color(0xFFF6EFEE),
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'Flutter Web · Firebase Auth · Google & GitHub',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 13,
                        color: Color(0xFFDF6F65),
                      ),
                    ),
                    const SizedBox(height: 20),
                    if (_errorMessage != null) ...[
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: const Color(0x29E05A50),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: const Color(0x59E05A50)),
                        ),
                        child: Text(
                          _errorMessage!,
                          style: const TextStyle(
                            color: Color(0xFFFFA59E),
                            fontSize: 12.5,
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),
                    ],
                    if (_isLoading)
                      const Center(child: CircularProgressIndicator())
                    else if (user == null) ...[
                      ElevatedButton.icon(
                        onPressed: () => _signIn(GoogleAuthProvider()),
                        icon: const Icon(Icons.login),
                        label: const Text('Войти через Google'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFFCF5C52),
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 13),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(10),
                          ),
                        ),
                      ),
                      const SizedBox(height: 10),
                      OutlinedButton.icon(
                        onPressed: () => _signIn(GithubAuthProvider()),
                        icon: const Icon(Icons.code),
                        label: const Text('Войти через GitHub'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: const Color(0xFFF6EFEE),
                          side: const BorderSide(color: Color(0xFF573F3C)),
                          padding: const EdgeInsets.symmetric(vertical: 13),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(10),
                          ),
                        ),
                      ),
                    ] else ...[
                      Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: const Color(0xFF261D1C),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: const Color(0xFF3C2D2B)),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('Имя: ${user.displayName ?? "Без имени"}'),
                            const SizedBox(height: 6),
                            Text('Email: ${user.email ?? "Скрыт"}'),
                            const SizedBox(height: 6),
                            Text(
                              'UID: ${user.uid}',
                              style: const TextStyle(
                                fontSize: 12,
                                color: Color(0xFFB8A5A3),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      OutlinedButton(
                        onPressed: _signOut,
                        style: OutlinedButton.styleFrom(
                          foregroundColor: const Color(0xFFF6EFEE),
                          side: const BorderSide(color: Color(0xFF573F3C)),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                        child: const Text('Выйти из аккаунта'),
                      ),
                    ],
                  ],
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}