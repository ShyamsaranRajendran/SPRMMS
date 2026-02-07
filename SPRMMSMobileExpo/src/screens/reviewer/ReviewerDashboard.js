import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {LogOut} from 'lucide-react-native';
import axios from 'axios';
import {styles} from '../../styles/styles';
import ReviewerGroupDetailsScreen from './ReviewerGroupDetailsScreen';
import ReviewerMarkEntryScreen from './ReviewerMarkEntryScreen';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const ReviewerDashboard = ({token, user, onLogout}) => {
  const [groups, setGroups] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);
  const [viewMode, setViewMode] = useState('reviews'); // 'reviews', 'groups', or 'history'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [groupsRes, reviewsRes] = await Promise.all([
        axios.get(`${API_URL}/reviewer/groups`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/reviewer/my-reviews`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setGroups(groupsRes.data);
      setReviews(reviewsRes.data);
    } catch (error) {
      console.error('Fetch data error:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', error.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleNavigate = (screen, group = null, review = null) => {
    setCurrentScreen(screen);
    if (group) setSelectedGroup(group);
    if (review) setSelectedReview(review);
  };

  const handleBack = () => {
    if (currentScreen === 'EnterMarks') {
      // Refresh data when coming back from mark entry
      fetchData();
      setCurrentScreen('dashboard');
      setSelectedReview(null);
    } else if (currentScreen === 'groupDetails') {
      setCurrentScreen('dashboard');
    } else {
      setCurrentScreen('dashboard');
      setSelectedGroup(null);
      setSelectedReview(null);
    }
  };

  // Render sub-screens
  if (currentScreen === 'groupDetails' && selectedGroup) {
    return (
      <ReviewerGroupDetailsScreen 
        token={token}
        group={selectedGroup}
        onBack={handleBack}
        onNavigate={handleNavigate}
      />
    );
  }

  if (currentScreen === 'EnterMarks' && selectedReview) {
    return (
      <ReviewerMarkEntryScreen 
        token={token}
        user={user}
        review={selectedReview}
        onBack={handleBack}
      />
    );
  }

  // Main dashboard
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Dashboard</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.modernLogoutBtn} activeOpacity={0.7}>
          <LogOut color="#ef4444" size={18} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* View Mode Toggle */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, viewMode === 'reviews' && styles.tabActive]}
          onPress={() => setViewMode('reviews')}
        >
          <Text style={[styles.tabText, viewMode === 'reviews' && styles.tabTextActive]}>
            Reviews
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, viewMode === 'groups' && styles.tabActive]}
          onPress={() => setViewMode('groups')}
        >
          <Text style={[styles.tabText, viewMode === 'groups' && styles.tabTextActive]}>
            My Groups ({groups.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, viewMode === 'history' && styles.tabActive]}
          onPress={() => setViewMode('history')}
        >
          <Text style={[styles.tabText, viewMode === 'history' && styles.tabTextActive]}>
            History
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Statistics Table */}
        <View style={{ margin: 16, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}>
          {/* Table Header */}
          <View style={{ backgroundColor: '#2196F3', flexDirection: 'row', padding: 12 }}>
            <Text style={{ flex: 1, color: '#fff', fontWeight: 'bold', fontSize: 14 }}>Review Status</Text>
            <Text style={{ width: 80, color: '#fff', fontWeight: 'bold', fontSize: 14, textAlign: 'center' }}>Count</Text>
          </View>
          
          {/* Table Rows */}
          <View style={{ flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' }}>
            <Text style={{ flex: 1, fontSize: 14, color: '#333' }}>In Progress</Text>
            <Text style={{ width: 80, fontSize: 16, fontWeight: 'bold', color: '#2196F3', textAlign: 'center' }}>
              {reviews.filter(r => r.status === 'in-progress' || r.status === 'pending').length}
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' }}>
            <Text style={{ flex: 1, fontSize: 14, color: '#333' }}>Completed</Text>
            <Text style={{ width: 80, fontSize: 16, fontWeight: 'bold', color: '#4CAF50', textAlign: 'center' }}>
              {reviews.filter(r => r.status === 'completed').length}
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', padding: 12 }}>
            <Text style={{ flex: 1, fontSize: 14, color: '#333' }}>My Groups</Text>
            <Text style={{ width: 80, fontSize: 16, fontWeight: 'bold', color: '#FF9800', textAlign: 'center' }}>
              {groups.length}
            </Text>
          </View>
        </View>

        {viewMode === 'reviews' ? (
          <>
            {/* Filtered Reviews - Only In-Progress */}
            {(() => {
              const filteredReviews = reviews.filter(review => {
                if (!review.group) return false;
                return review.status === 'pending' || review.status === 'in-progress';
              }).sort((a, b) => {
                // Sort by status first (pending -> in-progress -> completed)
                const statusOrder = { 'pending': 1, 'in-progress': 2, 'completed': 3 };
                if (statusOrder[a.status] !== statusOrder[b.status]) {
                  return statusOrder[a.status] - statusOrder[b.status];
                }
                // Then by date (most recent first)
                const dateA = new Date(a.completedAt || a.scheduledDate || a.createdAt);
                const dateB = new Date(b.completedAt || b.scheduledDate || b.createdAt);
                return dateB - dateA;
              });

              if (filteredReviews.length === 0) {
                return (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>
                      No in-progress reviews
                    </Text>
                  </View>
                );
              }

              return filteredReviews.map((review) => (
                <TouchableOpacity
                  key={review._id}
                  style={styles.card}
                  onPress={() => {
                    setSelectedReview(review);
                    setCurrentScreen('EnterMarks');
                  }}
                >
                  <View style={styles.reviewHeader}>
                    <Text style={styles.groupTitle}>{review.reviewName || 'Review'}</Text>
                    <View style={[
                      styles.statusBadge,
                      review.status === 'completed' ? styles.statusCompleted : 
                      review.status === 'in-progress' ? styles.statusProgress : 
                      styles.statusPending
                    ]}>
                      <Text style={styles.statusText}>{review.status}</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.groupId}>
                    {review.group?.groupId || 'N/A'} - {review.group?.title || 'N/A'}
                  </Text>
                  <Text style={styles.groupInfo}>
                    Panel: {review.group?.panelNumber || 'N/A'}
                  </Text>
                  <Text style={styles.groupInfo}>
                    Scheduled: {review.scheduledDate ? new Date(review.scheduledDate).toLocaleDateString() : 'N/A'}
                  </Text>
                  
                  <View style={styles.progressContainer}>
                    <Text style={styles.groupInfo}>
                      Progress: {review.progress || '0/0'} students
                    </Text>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill, 
                          { width: `${review.totalStudents > 0 ? (review.marksSubmitted / review.totalStudents) * 100 : 0}%` }
                        ]} 
                      />
                    </View>
                  </View>

                  <View style={styles.reviewerBadges}>
                    <Text style={styles.groupInfo}>Reviewers:</Text>
                    {review.assignedReviewers?.slice(0, 3).map((reviewer, idx) => (
                      <Text key={idx} style={styles.reviewerBadge}>
                        {reviewer?.name || 'N/A'}
                      </Text>
                    ))}
                  </View>
                </TouchableOpacity>
              ));
            })()}
          </>
        ) : viewMode === 'groups' ? (
          <>
            <Text style={styles.sectionTitle}>Assigned Groups</Text>
            
            {groups.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No groups assigned</Text>
              </View>
            ) : (
              groups.map((group) => (
                <TouchableOpacity
                  key={group._id}
                  style={styles.card}
                  onPress={() => handleNavigate('groupDetails', group)}
                >
                  <Text style={styles.groupTitle}>{group.title || group.groupId}</Text>
                  <Text style={styles.groupId}>Group ID: {group.groupId}</Text>
                  <Text style={styles.groupInfo}>Panel: {group.panelNumber}</Text>
                  <Text style={styles.groupInfo}>
                    Supervisor: {group.supervisor?.name || 'N/A'}
                  </Text>
                  <Text style={styles.groupInfo}>Students: {group.students.length}</Text>
                  
                  {group.reviewers && group.reviewers.length > 0 && (
                    <View style={{ marginTop: 8 }}>
                      <Text style={[styles.groupInfo, { fontWeight: 'bold' }]}>
                        Reviewers ({group.reviewers.length}):
                      </Text>
                      {group.reviewers.slice(0, 3).map((reviewer, idx) => (
                        <Text key={idx} style={[styles.groupInfo, { marginLeft: 10, fontSize: 12 }]}>
                          • {reviewer.name}
                        </Text>
                      ))}
                    </View>
                  )}
                </TouchableOpacity>
              ))
            )}
          </>
        ) : viewMode === 'history' ? (
          <>
           

            {/* All Completed Reviews - sorted by completion date */}
            <View style={styles.historySection}>
              <Text style={styles.historySectionTitle}>Completed Reviews</Text>
              <Text style={styles.historySectionSubtitle}>Recent to oldest</Text>
            </View>
            
            {(() => {
              const completedReviews = reviews
                .filter(r => r.status === 'completed' && r.group)
                .sort((a, b) => {
                  const dateA = new Date(a.completedAt || a.scheduledDate || a.createdAt);
                  const dateB = new Date(b.completedAt || b.scheduledDate || b.createdAt);
                  return dateB - dateA; // Most recent first
                });

              if (completedReviews.length === 0) {
                return (
                  <View style={styles.historyEmptyState}>
                    <Text style={styles.historyEmptyIcon}>📋</Text>
                    <Text style={styles.historyEmptyTitle}>No completed reviews yet</Text>
                    <Text style={styles.historyEmptyText}>Your completed reviews will appear here</Text>
                  </View>
                );
              }

              return completedReviews.map((review) => {
                const completedDate = review.completedAt ? new Date(review.completedAt) : new Date(review.scheduledDate);
                const daysAgo = Math.floor((new Date() - completedDate) / (1000 * 60 * 60 * 24));
                
                return (
                  <View key={review._id} style={styles.historyReviewCard}>
                    <View style={styles.historyCardHeader}>
                      <View style={styles.historyCardLeft}>
                        <Text style={styles.historyReviewName}>{review.reviewName || 'Review'}</Text>
                        <Text style={styles.historyGroupId}>{review.group?.groupId || 'N/A'}</Text>
                      </View>
                      <View style={styles.historyCompletedBadge}>
                        <Text style={styles.historyCompletedText}>✓</Text>
                      </View>
                    </View>
                    
                    <Text style={styles.historyGroupTitle}>{review.group?.title || 'N/A'}</Text>
                    
                    <View style={styles.historyInfoRow}>
                      <View style={styles.historyInfoItem}>
                        <Text style={styles.historyInfoLabel}>Panel</Text>
                        <Text style={styles.historyInfoValue}>{review.group?.panelNumber || 'N/A'}</Text>
                      </View>
                      <View style={styles.historyInfoItem}>
                        <Text style={styles.historyInfoLabel}>Marked</Text>
                        <Text style={styles.historyInfoValue}>{review.marksSubmitted || 0}/{review.totalStudents || 0}</Text>
                      </View>
                      <View style={styles.historyInfoItem}>
                        <Text style={styles.historyInfoLabel}>When</Text>
                        <Text style={styles.historyInfoValue}>
                          {daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.historyDateRow}>
                      <Text style={styles.historyDate}>📅 {completedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
                      {review.completedByMe && (
                        <View style={styles.historyFullCompleteBadge}>
                          <Text style={styles.historyFullCompleteText}>All Done</Text>
                        </View>
                      )}
                    </View>

                    {/* Show team reviewers */}
                    {review.assignedReviewers && review.assignedReviewers.length > 0 && (
                      <View style={styles.historyTeamSection}>
                        <Text style={styles.historyTeamTitle}>Team Reviewers:</Text>
                        <View style={styles.historyTeamList}>
                          {review.assignedReviewers.slice(0, 3).map((reviewer, idx) => (
                            <Text key={idx} style={styles.historyTeamMember}>
                              • {reviewer?.name || 'N/A'}
                            </Text>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                );
              });
            })()}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ReviewerDashboard;
