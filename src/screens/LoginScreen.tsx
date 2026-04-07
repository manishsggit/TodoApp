import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch } from '../store/hooks.ts';
import { userLogin } from '../store/actions';
import { ApiResponse } from '../types/General';
import { LoginResponse } from '../types/Login';

// Color constants
const COLORS = {
  placeholder: '#999',
  primary: '#3B82F6',
  background: '#F5F7FA',
  white: '#FFF',
  textDark: '#1F2937',
  textMedium: '#374151',
  textLight: '#6B7280',
  border: '#D1D5DB',
  error: '#EF4444',
  primaryLight: '#93C5FD',
};

const LoginScreen: React.FC = () => {
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Username validation
  const validateUsername = (emailValue: string): boolean => {
    if (!emailValue) {
      setEmailError('Username is required');
      return false;
    }
    if (emailValue.length < 3) {
      setEmailError('Username must be at least 3 characters');
      return false;
    }
    setEmailError('');
    return true;
  };

  // Password validation
  const validatePassword = (passwordValue: string): boolean => {
    if (!passwordValue) {
      setPasswordError('Password is required');
      return false;
    }
    if (passwordValue.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return false;
    }
    setPasswordError('');
    return true;
  };

  // Handle login
  const handleLogin = async () => {
    // Clear previous errors
    setEmailError('');
    setPasswordError('');

    // Validate inputs
    const isUsernameValid = validateUsername(email);
    const isPasswordValid = validatePassword(password);

    if (!isUsernameValid || !isPasswordValid) {
      return;
    }

    setIsLoading(true);

    try {
      // Dispatch login action (manual thunk returns promise directly)
      const result: ApiResponse<LoginResponse> = await dispatch(
        userLogin({ username: email, password }),
      );
      // Success
      if (result?.data) {
        Alert.alert(
          'Success',
          `Welcome ${result.data.firstName} ${result.data.lastName}!`,
        );
      }
    } catch (err: any) {
      // Handle error
      Alert.alert('Error', err.message || 'Login failed. Please try again.');
      console.error('Login failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Listo</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Username Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Username</Text>
              <TextInput
                style={[styles.input, emailError ? styles.inputError : null]}
                placeholder="Enter your email"
                placeholderTextColor={COLORS.placeholder}
                value={email}
                onChangeText={text => {
                  setEmail(text);
                  if (emailError) {
                    setEmailError('');
                  }
                }}
                onBlur={() => validateUsername(email)}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />
              {emailError ? (
                <Text style={styles.errorText}>{emailError}</Text>
              ) : null}
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={[styles.input, passwordError ? styles.inputError : null]}
                placeholder="Enter your password"
                placeholderTextColor={COLORS.placeholder}
                value={password}
                onChangeText={text => {
                  setPassword(text);
                  if (passwordError) {
                    setPasswordError('');
                  }
                }}
                onBlur={() => validatePassword(password)}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />
              {passwordError ? (
                <Text style={styles.errorText}>{passwordError}</Text>
              ) : null}
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                isLoading ? styles.loginButtonDisabled : null,
              ]}
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.loginButtonText}>Login</Text>
              )}
            </TouchableOpacity>

            {/* Demo Hint */}
            <View style={styles.hintContainer}>
              <Text style={styles.hintText}>💡 Demo Credentials:</Text>
              <Text style={styles.hintText}>
                Username: <Text style={styles.hintBold}>emilys</Text>
              </Text>
              <Text style={styles.hintText}>
                Password: <Text style={styles.hintBold}>emilyspass</Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMedium,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.textDark,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    backgroundColor: COLORS.primaryLight,
  },
  loginButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  hintContainer: {
    backgroundColor: COLORS.primaryLight + '20',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  hintText: {
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.textMedium,
    marginBottom: 4,
  },
  hintBold: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});

export default LoginScreen;
