import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import Card from '../common/Card';
import Button from '../common/Button';

export default function EmailOtpCard({
  purpose = 'login',
  email = '',
  initialCooldown = 60,
  expiresInSeconds = 300,
  loading = false,
  onVerify,
  onResend,
  onBack,
}) {
  const { theme } = useTheme();
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    setCooldown(initialCooldown);
  }, [initialCooldown]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const isRegister = purpose === 'register';
  const expiresMinutes = Math.max(1, Math.round((expiresInSeconds || 300) / 60));

  const handleVerify = async () => {
    const cleaned = otpCode.replace(/\D/g, '').trim();
    if (cleaned.length !== 6) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ 6 chữ số mã OTP');
      return;
    }
    await onVerify(cleaned);
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    try {
      const res = await onResend();
      if (res?.success) {
        setOtpCode('');
        setCooldown(res.resendCooldownSeconds || 60);
        Alert.alert('Thành công', res.message || 'Đã gửi lại mã OTP mới đến email của bạn');
      } else {
        if (res?.retryAfterSeconds) {
          setCooldown(res.retryAfterSeconds);
        }
        Alert.alert('Thông báo', res?.message || 'Không thể gửi lại mã OTP');
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <Card style={styles.card}>
      <TouchableOpacity onPress={onBack} style={styles.backRow}>
        <Ionicons name="arrow-back" size={16} color={theme.colors.primaryLight} />
        <Text style={[styles.backText, { color: theme.colors.primaryLight }]}>
          {isRegister ? 'Quay lại đăng ký' : 'Quay lại đăng nhập'}
        </Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(37, 99, 235, 0.14)' }]}>
          <Ionicons name="mail-open-outline" size={26} color={theme.colors.primary} />
        </View>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          {isRegister ? 'Xác thực Email đăng ký' : 'Xác thực OTP đăng nhập'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Mã OTP gồm 6 chữ số đã được gửi tới{' '}
          <Text style={{ fontWeight: '700', color: theme.colors.text }}>{email}</Text>.
          Vui lòng nhập mã để vào hệ thống.
        </Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Mã OTP (6 chữ số)</Text>
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: theme.colors.inputBg,
              borderColor: theme.colors.inputBorder,
            },
          ]}
        >
          <TextInput
            style={[styles.otpInput, { color: theme.colors.text }]}
            placeholder="000000"
            placeholderTextColor={theme.colors.textMuted}
            value={otpCode}
            onChangeText={(text) => setOtpCode(text.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
            textContentType="oneTimeCode"
          />
        </View>
        <Text style={[styles.hint, { color: theme.colors.textMuted }]}>
          Mã có hiệu lực trong {expiresMinutes} phút. Kiểm tra mục Spam nếu chưa thấy email.
        </Text>
      </View>

      <Button
        title="Xác thực & Vào hệ thống"
        onPress={handleVerify}
        loading={loading}
        size="lg"
        style={styles.verifyBtn}
      />

      <TouchableOpacity
        onPress={handleResend}
        disabled={cooldown > 0 || resending || loading}
        style={styles.resendBtn}
      >
        <Text
          style={[
            styles.resendText,
            {
              color:
                cooldown > 0 || resending || loading
                  ? theme.colors.textMuted
                  : theme.colors.primaryLight,
            },
          ]}
        >
          {resending
            ? 'Đang gửi lại mã...'
            : cooldown > 0
            ? `Gửi lại mã sau ${cooldown}s`
            : 'Gửi lại mã OTP'}
        </Text>
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  inputWrapper: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 52,
    justifyContent: 'center',
  },
  otpInput: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 10,
    textAlign: 'center',
  },
  hint: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 16,
  },
  verifyBtn: {
    marginTop: 4,
    marginBottom: 12,
  },
  resendBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  resendText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
