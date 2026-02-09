import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Animated,
  Image,
} from 'react-native';
import {api} from './src/api';

type LoginProps = {
  onLogin: (username: string) => void;
};

const LOGIN_TIMEOUT_MS = 4000;

const Login: React.FC<LoginProps> = ({onLogin}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const scaleAnim = useState(new Animated.Value(1))[0];
  const opacityAnim = useState(new Animated.Value(1))[0];
  const cardScale = useState(new Animated.Value(0.95))[0];
  const cardOpacity = useState(new Animated.Value(0))[0];

  useEffect(() => {
    // Animate card entrance
    Animated.parallel([
      Animated.spring(cardScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogin = async (user?: string, pass?: string) => {
    setError('');
    // Only use args if they're strings (Quick Login passes them; main button passes event)
    const currentUser = typeof user === 'string' ? user : username;
    const currentPass = typeof pass === 'string' ? pass : password;

    setLoading(true);
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), LOGIN_TIMEOUT_MS)
    );

    try {
      const result = await Promise.race([
        api.login(currentUser, currentPass),
        timeoutPromise,
      ]);
      if (result.success) {
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1.1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start(() => {
          onLogin(result.username);
        });
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Unable to reach server. Please ensure the backend is running at localhost:3001.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: any) => {
    if (e.nativeEvent.key === 'Enter') {
      handleLogin();
    }
  };

  // Add web-specific styles for advanced effects
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'blue-kaktus-login-styles';
      let existingStyle = document.getElementById(styleId);
      if (existingStyle) {
        existingStyle.remove();
      }
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes glow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        [data-login-container] {
          background: linear-gradient(135deg, #0a1628 0%, #0f1e3a 30%, #1a2f4a 60%, #1e3a5f 100%) !important;
          margin: 0 !important;
          height: 100vh !important;
          width: 100vw !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          overflow: hidden !important;
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
        }
        [data-login-grid] {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          width: 100% !important;
          height: 100% !important;
          background-image:
            linear-gradient(rgba(96,165,250,0.15) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96,165,250,0.15) 1px, transparent 1px) !important;
          background-size: 40px 40px !important;
          opacity: 0.6 !important;
          pointer-events: none !important;
          z-index: 1 !important;
        }
        [data-glass-card] {
          background: rgba(255, 255, 255, 0.05) !important;
          backdrop-filter: blur(20px) !important;
          -webkit-backdrop-filter: blur(20px) !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3),
                      0 0 0 1px rgba(255, 255, 255, 0.05) inset,
                      0 0 60px rgba(59, 130, 246, 0.1) !important;
        }
        [data-input-field] {
          background: rgba(255, 255, 255, 0.08) !important;
          backdrop-filter: blur(10px) !important;
          -webkit-backdrop-filter: blur(10px) !important;
          border: 1px solid rgba(255, 255, 255, 0.15) !important;
          transition: all 0.3s ease !important;
        }
        [data-input-field]:focus {
          background: rgba(255, 255, 255, 0.12) !important;
          border-color: rgba(59, 130, 246, 0.5) !important;
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.3),
                      0 0 0 3px rgba(59, 130, 246, 0.1) !important;
        }
        [data-glow-button] {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
          background-size: 200% 200% !important;
          animation: gradient 3s ease infinite !important;
          box-shadow: 0 10px 30px rgba(59, 130, 246, 0.4),
                      0 0 20px rgba(59, 130, 246, 0.3),
                      inset 0 1px 0 rgba(255, 255, 255, 0.2) !important;
        }
        [data-glow-button]:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 15px 40px rgba(59, 130, 246, 0.5),
                      0 0 30px rgba(59, 130, 246, 0.4),
                      inset 0 1px 0 rgba(255, 255, 255, 0.3) !important;
        }
        [data-glow-button]:active {
          transform: translateY(0px) !important;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <View 
      style={styles.container}
      data-login-container={Platform.OS === 'web' ? '' : undefined}>
      {/* Grid Background */}
      <View 
        style={styles.gridOverlay}
        data-login-grid={Platform.OS === 'web' ? '' : undefined}
      />

      {/* Login Card */}
      <Animated.View 
        style={[
          styles.loginCard,
          {
            transform: [{scale: cardScale}],
            opacity: cardOpacity,
          },
        ]}
        data-glass-card={Platform.OS === 'web' ? '' : undefined}>
        <Animated.View 
          style={[
            {
              transform: [{scale: scaleAnim}],
              opacity: opacityAnim,
            },
          ]}>
          {/* Brand Name */}
          <Text style={styles.brandTitle}>BlueKaktus</Text>
          
          {/* Tagline */}
          <Text style={styles.tagline}>TECH FASHION PRODUCTIVITY</Text>

          {/* Username Input */}
          <View 
            style={[
              styles.inputGroup,
              focusedInput === 'username' && styles.inputGroupFocused,
            ]}
            data-input-field={Platform.OS === 'web' ? '' : undefined}>
            <View style={styles.iconWrapper}>
              <Image
                source={{
                  uri: 'https://img.icons8.com/ios-filled/50/user.png',
                }}
                style={styles.inputIcon}
                resizeMode="contain"
              />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Enter Username"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={username}
              onChangeText={setUsername}
              onKeyPress={handleKeyPress}
              onFocus={() => setFocusedInput('username')}
              onBlur={() => setFocusedInput(null)}
              autoCapitalize="none"
            />
          </View>

          {/* Password Input */}
          <View 
            style={[
              styles.inputGroup,
              focusedInput === 'password' && styles.inputGroupFocused,
            ]}
            data-input-field={Platform.OS === 'web' ? '' : undefined}>
            <View style={styles.iconWrapper}>
              <Image
                source={{
                  uri: 'https://img.icons8.com/ios-filled/50/lock-2.png',
                }}
                style={styles.inputIcon}
                resizeMode="contain"
              />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Enter Password"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={password}
              onChangeText={setPassword}
              onKeyPress={handleKeyPress}
              onFocus={() => setFocusedInput('password')}
              onBlur={() => setFocusedInput(null)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeIcon}>
              <Image
                source={{
                  uri: showPassword
                    ? 'https://img.icons8.com/ios-filled/50/visible.png'
                    : 'https://img.icons8.com/ios-filled/50/closed-eye.png',
                }}
                style={styles.eyeIconImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* Error Message */}
          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Login Button */}
          <TouchableOpacity 
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]} 
            onPress={() => handleLogin()}
            disabled={loading}
            activeOpacity={0.9}
            data-glow-button={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.loginBtnText}>{loading ? 'Signing in…' : 'Login'}</Text>
          </TouchableOpacity>

          {/* Quick Login Buttons */}
          <View style={styles.quickLoginSection}>
            <Text style={styles.quickLoginTitle}>Quick Login</Text>
            <View style={styles.quickLoginButtons}>
              <TouchableOpacity
                style={styles.quickLoginBtn}
                onPress={() => {
                  setUsername('admin');
                  setPassword('admin123');
                  handleLogin('admin', 'admin123');
                }}>
                <Text style={styles.quickLoginBtnText}>Admin</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLoginBtn}
                onPress={() => {
                  setUsername('manager');
                  setPassword('manager123');
                  handleLogin('manager', 'manager123');
                }}>
                <Text style={styles.quickLoginBtnText}>Manager</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLoginBtn}
                onPress={() => {
                  setUsername('user');
                  setPassword('user123');
                  handleLogin('user', 'user123');
                }}>
                <Text style={styles.quickLoginBtnText}>User</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1628',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    pointerEvents: 'none',
    zIndex: 1,
    width: '100%',
    height: '100%',
  },
  loginCard: {
    width: 420,
    maxWidth: '90%',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    zIndex: 10,
    position: 'relative',
    ...Platform.select({
      web: {
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05) inset, 0 0 60px rgba(59, 130, 246, 0.1)',
      },
      default: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
    }),
  },
  brandTitle: {
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#FFFFFF',
    marginBottom: 8,
    marginTop: 0,
    textAlign: 'center',
    ...Platform.select({
      web: {
        textShadow: '0 0 20px rgba(59, 130, 246, 0.5)',
      },
    }),
  },
  tagline: {
    fontSize: 12,
    opacity: 0.8,
    marginBottom: 32,
    letterSpacing: 3,
    color: '#FFFFFF',
    fontWeight: '400',
    textAlign: 'center',
  },
  inputGroup: {
    width: '100%',
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    ...Platform.select({
      web: {
        background: 'rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
      },
      default: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
      },
    }),
  },
  inputGroupFocused: {
    ...Platform.select({
      web: {
        background: 'rgba(255, 255, 255, 0.12)',
        borderColor: 'rgba(59, 130, 246, 0.5)',
        boxShadow: '0 0 20px rgba(59, 130, 246, 0.3), 0 0 0 3px rgba(59, 130, 246, 0.1)',
      },
      default: {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderColor: 'rgba(59, 130, 246, 0.5)',
      },
    }),
  },
  iconWrapper: {
    marginRight: 12,
  },
  inputIcon: {
    width: 20,
    height: 20,
    opacity: 0.7,
    tintColor: '#FFFFFF',
  },
  input: {
    flex: 1,
    borderWidth: 0,
    fontSize: 15,
    color: '#FFFFFF',
    padding: 0,
    fontFamily: Platform.OS === 'web' ? 'Inter, sans-serif' : undefined,
    backgroundColor: 'transparent',
  },
  eyeIcon: {
    padding: 4,
    marginLeft: 8,
  },
  eyeIconImage: {
    width: 20,
    height: 20,
    opacity: 0.7,
    tintColor: '#FFFFFF',
  },
  errorContainer: {
    width: '100%',
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  loginBtn: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    ...Platform.select({
      web: {
        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)',
        boxShadow: '0 10px 30px rgba(59, 130, 246, 0.4), 0 0 20px rgba(59, 130, 246, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
      },
      default: {
        backgroundColor: '#3b82f6',
      },
    }),
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 1,
    fontFamily: Platform.OS === 'web' ? 'Inter, sans-serif' : undefined,
  },
  loginBtnDisabled: {
    opacity: 0.7,
  },
  quickLoginSection: {
    width: '100%',
    marginTop: 24,
    alignItems: 'center',
  },
  quickLoginTitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 12,
    letterSpacing: 1,
    fontWeight: '500',
  },
  quickLoginButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    justifyContent: 'center',
  },
  quickLoginBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLoginBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    fontFamily: Platform.OS === 'web' ? 'Inter, sans-serif' : undefined,
  },
});

export default Login;
