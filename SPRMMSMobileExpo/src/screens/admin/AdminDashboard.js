import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {LinearGradient} from 'expo-linear-gradient';
import axios from 'axios';
import {LogOut, Users, FolderOpen, CheckCircle, UserPlus, FileText, BarChart3, ClipboardList, ChevronRight} from 'lucide-react-native';
import {styles} from '../../styles/styles';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const AdminDashboard = ({ token, onLogout, onNavigate }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: onLogout
        }
      ]
    );
  };

  const StatCard = ({ title, value, icon: Icon, colors }) => (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradientStatCard}
    >
      <View style={styles.statCardIconBadge}>
        <Icon color="#fff" size={20} strokeWidth={2.5} />
      </View>
      <Text style={styles.gradientStatValue}>{value}</Text>
      <Text style={styles.gradientStatLabel}>{title}</Text>
    </LinearGradient>
  );

  const ActionCard = ({ title, subtitle, icon: Icon, onPress, color }) => (
    <TouchableOpacity
      style={styles.cleanActionCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.cleanActionIcon, { backgroundColor: `${color}10` }]}>
        <Icon color={color} size={22} strokeWidth={2} />
      </View>
      <View style={styles.cleanActionContent}>
        <Text style={styles.cleanActionTitle}>{title}</Text>
        <Text style={styles.cleanActionSubtitle}>{subtitle}</Text>
      </View>
      <ChevronRight color="#d1d5db" size={20} strokeWidth={2} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.cleanHeader}>
        <Text style={styles.cleanHeaderTitle}>Admin Dashboard</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.modernLogoutBtn} activeOpacity={0.7}>
          <LogOut color="#ef4444" size={18} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.cleanContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 50 }} />
        ) : (
          <>
            {/* Statistics Cards */}
            <View style={styles.cleanStatsGrid}>
              <StatCard
                title="Groups"
                value={stats?.totalGroups || 0}
                colors={['#3b82f6', '#2563eb']}
                icon={FolderOpen}
              />
              <StatCard
                title="Users"
                value={stats?.totalStudents || 0}
                colors={['#14b8a6', '#0d9488']}
                icon={Users}
              />
              <StatCard
                title="Reviews"
                value={stats?.totalReviews || 0}
                colors={['#10b981', '#059669']}
                icon={CheckCircle}
              />
              <StatCard
                title="Reports"
                value={stats?.totalGroups || 0}
                colors={['#f59e0b', '#d97706']}
                icon={BarChart3}
              />
            </View>

            {/* Quick Actions */}
            <View style={styles.cleanSectionHeader}>
              <Text style={styles.cleanSectionTitle}>Quick Actions</Text>
            </View>
            
            <View style={styles.cleanQuickActionsGrid}>
              <TouchableOpacity
                style={styles.cleanQuickActionCard}
                onPress={() => onNavigate('CreateGroup')}
                activeOpacity={0.7}
              >
                <View style={[styles.cleanQuickActionIcon, { backgroundColor: '#2563eb10' }]}>
                  <FolderOpen color="#2563eb" size={24} strokeWidth={2} />
                </View>
                <Text style={styles.cleanQuickActionTitle}>New Group</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cleanQuickActionCard}
                onPress={() => onNavigate('CreateUser')}
                activeOpacity={0.7}
              >
                <View style={[styles.cleanQuickActionIcon, { backgroundColor: '#0d948810' }]}>
                  <UserPlus color="#0d9488" size={24} strokeWidth={2} />
                </View>
                <Text style={styles.cleanQuickActionTitle}>New User</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cleanQuickActionCard}
                onPress={() => onNavigate('CreateReview')}
                activeOpacity={0.7}
              >
                <View style={[styles.cleanQuickActionIcon, { backgroundColor: '#05966910' }]}>
                  <FileText color="#059669" size={24} strokeWidth={2} />
                </View>
                <Text style={styles.cleanQuickActionTitle}>New Review</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cleanQuickActionCard}
                onPress={() => onNavigate('Reports')}
                activeOpacity={0.7}
              >
                <View style={[styles.cleanQuickActionIcon, { backgroundColor: '#d9770610' }]}>
                  <BarChart3 color="#d97706" size={24} strokeWidth={2} />
                </View>
                <Text style={styles.cleanQuickActionTitle}>Reports</Text>
              </TouchableOpacity>
            </View>

            {/* Management */}
            <View style={styles.cleanSectionHeader}>
              <Text style={styles.cleanSectionTitle}>Management</Text>
            </View>

            <View style={styles.cleanActionsList}>
              <ActionCard
                title="Manage Groups"
                subtitle="View and edit student groups"
                icon={FolderOpen}
                color="#2563eb"
                onPress={() => onNavigate('ManageGroups')}
              />
              <ActionCard
                title="Manage Users"
                subtitle="Add, edit, or remove users"
                icon={Users}
                color="#0d9488"
                onPress={() => onNavigate('ManageUsers')}
              />
              <ActionCard
                title="Manage Reviews"
                subtitle="Configure review sessions"
                icon={ClipboardList}
                color="#059669"
                onPress={() => onNavigate('ManageReviews')}
              />
              <ActionCard
                title="View Reports"
                subtitle="Download and analyze reports"
                icon={BarChart3}
                color="#d97706"
                onPress={() => onNavigate('Reports')}
              />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminDashboard;
