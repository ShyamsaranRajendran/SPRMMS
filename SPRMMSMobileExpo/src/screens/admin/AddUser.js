import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {LinearGradient} from 'expo-linear-gradient';
import {UserPlus, User, Mail, Lock, ArrowLeft} from 'lucide-react-native';
import {createUser} from '../../services/api';
import {styles} from '../../styles/styles';

const AddUser = ({token, onBack}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const userData = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: 'supervisor'
      };

      await createUser(userData);
      Alert.alert('Success', 'Supervisor created successfully', [
        {text: 'OK', onPress: () => {
          if (onBack) {
            onBack();
          }
        }},
      ]);
    } catch (error) {
      console.error('Create user error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create supervisor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Modern Header */}
      <View style={styles.modernFormHeader}>
        <TouchableOpacity
          onPress={() => {
            if (onBack) {
              onBack();
            }
          }}
          style={styles.modernBackButton}
          activeOpacity={0.7}
        >
          <ArrowLeft color="#374151" size={22} strokeWidth={2.5} />
        </TouchableOpacity>
        <View style={styles.modernHeaderBadge}>
          <UserPlus color="#2563eb" size={22} strokeWidth={2.5} />
        </View>
        <View style={styles.modernHeaderTextContainer}>
          <Text style={styles.modernHeaderTitle}>Add Supervisor</Text>
          <Text style={styles.modernHeaderSubtitle}>Create a new supervisor account</Text>
        </View>
      </View>

      <ScrollView style={styles.cleanContent} showsVerticalScrollIndicator={false}>
        
        {/* Supervisor Details Section */}
        <View style={styles.modernFormSection}>
          <View style={[styles.modernSectionHeader, {backgroundColor: '#2563eb10'}]}>
            <User color="#2563eb" size={18} strokeWidth={2.5} />
            <Text style={[styles.modernSectionTitle, {color: '#2563eb'}]}>Supervisor Details</Text>
          </View>

          <View style={styles.modernFormCard}>
            <View style={styles.modernInputGroup}>
              <Text style={styles.modernInputLabel}>Full Name *</Text>
              <View style={styles.modernInputWrapper}>
                <User color="#9ca3af" size={18} strokeWidth={2} />
                <TextInput
                  style={styles.modernInput}
                  placeholder="Enter full name"
                  value={name}
                  onChangeText={setName}
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            <View style={styles.modernInputGroup}>
              <Text style={styles.modernInputLabel}>Email Address *</Text>
              <View style={styles.modernInputWrapper}>
                <Mail color="#9ca3af" size={18} strokeWidth={2} />
                <TextInput
                  style={styles.modernInput}
                  placeholder="Enter email address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            <View style={styles.modernInputGroup}>
              <Text style={styles.modernInputLabel}>Password *</Text>
              <View style={styles.modernInputWrapper}>
                <Lock color="#9ca3af" size={18} strokeWidth={2} />
                <TextInput
                  style={styles.modernInput}
                  placeholder="Enter password (min. 6 characters)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
          style={styles.modernSubmitButtonContainer}
        >
          <LinearGradient
            colors={['#2563eb', '#1d4ed8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.modernSubmitButton}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <UserPlus color="#fff" size={20} strokeWidth={2.5} />
                <Text style={styles.modernSubmitButtonText}>Create Supervisor</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <View style={{height: 30}} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default AddUser;
