import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, TextInput, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {ChevronLeft, Plus} from 'lucide-react-native';
import {styles} from '../../styles/styles';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const ManageUsers = ({ token, onBack, onNavigate }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [expandedCards, setExpandedCards] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this user?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/admin/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              Alert.alert('Success', 'User deleted successfully');
              fetchUsers();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete user');
            }
          }
        }
      ]
    );
  };

  const toggleCardExpanded = (userId) => {
    setExpandedCards(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case 'admin': return '⚙️';
      case 'supervisor': return '👨‍🏫';
      case 'student': return '🎓';
      case 'reviewer': return '👤';
      default: return '👤';
    }
  };

  const getRoleColor = (role) => {
    switch(role) {
      case 'admin': return '#f44336';
      case 'supervisor': return '#2196F3';
      case 'student': return '#4CAF50';
      case 'reviewer': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.headerSection}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft color="#007AFF" size={20} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Manage Users</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => onNavigate('CreateUser')}
          >
            <Plus color="#fff" size={18} strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, email, or reg no..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchButton}>
              <Text style={styles.clearSearchIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.sortBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flex: 1}}>
          <TouchableOpacity
            style={[styles.chip, filterRole === 'all' && styles.chipActive]}
            onPress={() => setFilterRole('all')}
          >
            <Text style={[styles.chipText, filterRole === 'all' && styles.chipTextActive]}>All Users</Text>
          </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, filterRole === 'supervisor' && styles.chipActive]}
          onPress={() => setFilterRole('supervisor')}
        >
          <Text style={[styles.chipText, filterRole === 'supervisor' && styles.chipTextActive]}>👨‍🏫 Supervisors</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, filterRole === 'student' && styles.chipActive]}
          onPress={() => setFilterRole('student')}
        >
          <Text style={[styles.chipText, filterRole === 'student' && styles.chipTextActive]}>🎓 Students</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, filterRole === 'admin' && styles.chipActive]}
          onPress={() => setFilterRole('admin')}
        >
          <Text style={[styles.chipText, filterRole === 'admin' && styles.chipTextActive]}>⚙️ Admins</Text>
        </TouchableOpacity>
        </ScrollView>
        {searchQuery !== '' && (
          <TouchableOpacity style={styles.clearFiltersButton} onPress={() => {
            setSearchQuery('');
            setFilterRole('all');
            setCurrentPage(1);
          }}>
            <Text style={styles.clearFiltersText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#2196F3" style={{ marginTop: 50 }} />
        ) : (
          <>
          {users
            .filter(user => {
              const matchesSearch = searchQuery === '' ||
                user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (user.regNo && user.regNo.toLowerCase().includes(searchQuery.toLowerCase()));
              const matchesRole = filterRole === 'all' || user.role === filterRole;
              return matchesSearch && matchesRole;
            })
            .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
            .map((user) => {
              const isExpanded = expandedCards[user._id];
              return (
            <TouchableOpacity
              key={user._id}
              style={[styles.card, isExpanded && styles.cardExpanded]}
              onPress={() => toggleCardExpanded(user._id)}
              activeOpacity={0.7}
            >
              <View style={{flex: 1}}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardHeaderLeft}>
                    <Text style={styles.groupTitle}>{getRoleIcon(user.role)} {user.name}</Text>
                    <Text style={styles.groupId}>📧 {user.email}</Text>
                  </View>
                  <View style={[styles.reviewerBadge, {backgroundColor: getRoleColor(user.role)}]}>
                    <Text style={styles.reviewerBadgeText}>{user.role}</Text>
                  </View>
                </View>

                {user.regNo && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>🎓 Reg No:</Text>
                    <Text style={styles.infoValue}>{user.regNo}</Text>
                  </View>
                )}

                {isExpanded && (
                  <View style={styles.expandedContent}>
                    <View style={styles.divider} />
                    
                    <Text style={styles.expandedTitle}>📋 User Details</Text>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Role:</Text>
                      <Text style={styles.infoValue}>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Email:</Text>
                      <Text style={styles.infoValue}>{user.email}</Text>
                    </View>
                    {user.regNo && (
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Registration No:</Text>
                        <Text style={styles.infoValue}>{user.regNo}</Text>
                      </View>
                    )}
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>User ID:</Text>
                      <Text style={[styles.infoValue, {fontSize: 11, color: '#999'}]}>{user._id}</Text>
                    </View>
                  </View>
                )}

                <View style={[styles.actionRow, {marginTop: isExpanded ? 16 : 12}]}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.dangerButton]}
                    onPress={(e) => {
                      e.stopPropagation();
                      deleteUser(user._id);
                    }}
                  >
                    <Text style={styles.actionButtonText}>🗑 Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )})}
          
          {!loading && users.length > 0 && (() => {
            const filteredUsers = users.filter(user => {
              const matchesSearch = searchQuery === '' ||
                user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (user.regNo && user.regNo.toLowerCase().includes(searchQuery.toLowerCase()));
              const matchesRole = filterRole === 'all' || user.role === filterRole;
              return matchesSearch && matchesRole;
            });
            const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
            const startIndex = (currentPage - 1) * itemsPerPage + 1;
            const endIndex = Math.min(currentPage * itemsPerPage, filteredUsers.length);
            
            return (
              <>
                <View style={styles.paginationContainer}>
                  <View style={styles.paginationInfo}>
                    <Text style={styles.paginationText}>
                      Showing {startIndex}-{endIndex} of {filteredUsers.length} users
                    </Text>
                    <Text style={styles.paginationPageText}>
                      Page {currentPage} of {totalPages}
                    </Text>
                  </View>
                  
                  <View style={styles.paginationControls}>
                    <TouchableOpacity
                      style={[styles.paginationButton, currentPage === 1 && styles.paginationButtonDisabled]}
                      onPress={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                    >
                      <Text style={[styles.paginationButtonText, currentPage === 1 && styles.paginationButtonTextDisabled]}>
                        ⏮ First
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.paginationButton, currentPage === 1 && styles.paginationButtonDisabled]}
                      onPress={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      <Text style={[styles.paginationButtonText, currentPage === 1 && styles.paginationButtonTextDisabled]}>
                        ← Prev
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.paginationButton, currentPage === totalPages && styles.paginationButtonDisabled]}
                      onPress={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <Text style={[styles.paginationButtonText, currentPage === totalPages && styles.paginationButtonTextDisabled]}>
                        Next →
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.paginationButton, currentPage === totalPages && styles.paginationButtonDisabled]}
                      onPress={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                    >
                      <Text style={[styles.paginationButtonText, currentPage === totalPages && styles.paginationButtonTextDisabled]}>
                        Last ⏭
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            );
          })()}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ManageUsers;
