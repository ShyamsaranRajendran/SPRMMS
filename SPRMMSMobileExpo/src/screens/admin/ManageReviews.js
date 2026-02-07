import React, {useState, useEffect} from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, TextInput, StatusBar } from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {ChevronLeft, Plus} from 'lucide-react-native';
import {styles} from '../../styles/styles';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const ManageReviews = ({ token, onBack, onNavigate }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedCards, setExpandedCards] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/reviews`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReviews(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (reviewId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this review? This will also delete all associated marks.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/admin/reviews/${reviewId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              Alert.alert('Success', 'Review deleted successfully');
              fetchReviews();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete review');
            }
          }
        }
      ]
    );
  };

  const toggleCardExpanded = (reviewId) => {
    setExpandedCards(prev => ({
      ...prev,
      [reviewId]: !prev[reviewId]
    }));
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return '#4CAF50';
      case 'in-progress': return '#FF9800';
      case 'pending': return '#9E9E9E';
      default: return '#9E9E9E';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return '✓';
      case 'in-progress': return '⏳';
      case 'pending': return '🕒';
      default: return '📝';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.headerSection}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft color="#007AFF" size={24} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Manage Reviews</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => onNavigate('CreateReview')}
          >
            <Plus color="#fff" size={22} strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by group ID, title, or review name..."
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
          style={[styles.chip, filterStatus === 'all' && styles.chipActive]}
          onPress={() => setFilterStatus('all')}
        >
          <Text style={[styles.chipText, filterStatus === 'all' && styles.chipTextActive]}>All Reviews</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, filterStatus === 'in-progress' && styles.chipActive]}
          onPress={() => setFilterStatus('in-progress')}
        >
          <Text style={[styles.chipText, filterStatus === 'in-progress' && styles.chipTextActive]}>⏳ In Progress</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, filterStatus === 'completed' && styles.chipActive]}
          onPress={() => setFilterStatus('completed')}
        >
          <Text style={[styles.chipText, filterStatus === 'completed' && styles.chipTextActive]}>✓ Completed</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, filterStatus === 'pending' && styles.chipActive]}
          onPress={() => setFilterStatus('pending')}
        >
          <Text style={[styles.chipText, filterStatus === 'pending' && styles.chipTextActive]}>🕒 Pending</Text>
        </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#2196F3" style={{ marginTop: 50 }} />
        ) : reviews.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No reviews found</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => onNavigate('CreateReview')}
            >
              <Text style={styles.emptyButtonText}>Create First Review</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
          {reviews
            .filter(review => {
              const matchesSearch = searchQuery === '' ||
                review.reviewName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                review.group?.groupId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                review.group?.title.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesStatus = filterStatus === 'all' || review.status === filterStatus;
              return matchesSearch && matchesStatus;
            })
            .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
            .map((review) => {
              const isExpanded = expandedCards[review._id];
              return (
            <TouchableOpacity
              key={review._id}
              style={[styles.card, isExpanded && styles.cardExpanded]}
              onPress={() => toggleCardExpanded(review._id)}
              activeOpacity={0.7}
            >
              <View style={{flex: 1}}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardHeaderLeft}>
                    <Text style={styles.groupTitle}>📝 {review.reviewName}</Text>
                    <Text style={styles.groupId}>📋 {review.group?.groupId}</Text>
                  </View>
                  <View style={[styles.reviewerBadge, {backgroundColor: getStatusColor(review.status)}]}>
                    <Text style={styles.reviewerBadgeText}>{getStatusIcon(review.status)} {review.status}</Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>📚 Group:</Text>
                  <Text style={styles.infoValue}>{review.group?.title || 'N/A'}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>📅 Scheduled:</Text>
                  <Text style={styles.infoValue}>
                    {new Date(review.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                </View>

                {isExpanded && (
                  <View style={styles.expandedContent}>
                    <View style={styles.divider} />
                    
                    <Text style={styles.expandedTitle}>📋 Review Details</Text>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Review Number:</Text>
                      <Text style={styles.infoValue}>{review.reviewNo || 'N/A'}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Edit Window:</Text>
                      <Text style={styles.infoValue}>{review.editWindowHours || 3} hours</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Status:</Text>
                      <Text style={styles.infoValue}>{review.status}</Text>
                    </View>
                    {review.markingCriteria && (
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Marking Criteria:</Text>
                        <Text style={styles.infoValue}>{review.markingCriteria.length} items</Text>
                      </View>
                    )}
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Review ID:</Text>
                      <Text style={[styles.infoValue, {fontSize: 11, color: '#999'}]}>{review._id}</Text>
                    </View>
                  </View>
                )}

                <View style={[styles.actionRow, {marginTop: isExpanded ? 16 : 12}]}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.dangerButton]}
                    onPress={(e) => {
                      e.stopPropagation();
                      deleteReview(review._id);
                    }}
                  >
                    <Text style={styles.actionButtonText}>🗑 Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )})}
          
          {!loading && reviews.length > 0 && (() => {
            const filteredReviews = reviews.filter(review => {
              const matchesSearch = searchQuery === '' ||
                review.reviewName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                review.group?.groupId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                review.group?.title.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesStatus = filterStatus === 'all' || review.status === filterStatus;
              return matchesSearch && matchesStatus;
            });
            const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);
            const startIndex = (currentPage - 1) * itemsPerPage + 1;
            const endIndex = Math.min(currentPage * itemsPerPage, filteredReviews.length);
            
            return (
              <>
                <View style={styles.paginationContainer}>
                  <View style={styles.paginationInfo}>
                    <Text style={styles.paginationText}>
                      Showing {startIndex}-{endIndex} of {filteredReviews.length} reviews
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

export default ManageReviews;
