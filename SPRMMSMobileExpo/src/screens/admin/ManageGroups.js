import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Modal, FlatList, TextInput, StatusBar, Platform} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {styles} from '../../styles/styles';
import { Plus, ChevronLeft } from "lucide-react-native";
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const ManageGroups = ({ token, onBack, onNavigate }) => {
  const [groups, setGroups] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPanel, setFilterPanel] = useState('all');
  const [filterSupervisor, setFilterSupervisor] = useState('all');
  const [filterReviewerStatus, setFilterReviewerStatus] = useState('all');
  const [sortBy, setSortBy] = useState('groupId');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showFilterOverlay, setShowFilterOverlay] = useState(false);
  const [expandedCards, setExpandedCards] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    fetchGroups();
    fetchSupervisors();
  }, []);

  const fetchGroups = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/groups`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGroups(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  const fetchSupervisors = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const supervisorList = response.data.filter(user => user.role === 'supervisor');
      setSupervisors(supervisorList);
    } catch (error) {
      // Failed to load supervisors
    }
  };

  const openAssignModal = (group) => {
    setSelectedGroup(group);
    setSelectedReviewers(group.reviewers?.map(r => r._id) || []);
    setAssignModalVisible(true);
  };

  const toggleReviewer = (reviewerId) => {
    setSelectedReviewers(prev => {
      if (prev.includes(reviewerId)) {
        return prev.filter(id => id !== reviewerId);
      } else {
        if (prev.length >= 3) {
          Alert.alert('Limit Reached', 'Maximum 3 reviewers allowed per group');
          return prev;
        }
        return [...prev, reviewerId];
      }
    });
  };

  const saveReviewerAssignment = async () => {
    if (selectedReviewers.length === 0) {
      Alert.alert('Error', 'Please select at least one reviewer');
      return;
    }

    try {
      await axios.put(
        `${API_URL}/admin/group/${selectedGroup._id}/reviewers`,
        { reviewers: selectedReviewers },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Alert.alert('Success', 'Reviewers assigned successfully');
      setAssignModalVisible(false);
      fetchGroups();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to assign reviewers');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterPanel('all');
    setFilterSupervisor('all');
    setFilterReviewerStatus('all');
    setSortBy('groupId');
    setSortOrder('asc');
    setCurrentPage(1);
  };

  const toggleCardExpanded = (groupId) => {
    setExpandedCards(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const deleteGroup = async (groupId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this group?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/admin/group/${groupId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              Alert.alert('Success', 'Group deleted successfully');
              fetchGroups();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete group');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.headerSection}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft color="#007AFF" size={20} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Manage Groups</Text>
          <TouchableOpacity
  style={styles.addButton}
  onPress={() => onNavigate('CreateGroup')}
>
  <Plus color="#fff" size={18} strokeWidth={2.5} />
</TouchableOpacity>

        </View>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilterOverlay(true)}
          >
            <Text style={styles.filterButtonIcon}>⚙️</Text>
            <Text style={styles.filterButtonText}>Advanced Filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search groups..."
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
        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => {
            if (sortBy === 'groupId') {
              setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
            } else {
              setSortBy('groupId');
              setSortOrder('asc');
            }
          }}
        >
          <Text style={styles.sortText}>
            Sort: {sortBy === 'groupId' ? 'Group ID' : sortBy === 'title' ? 'Title' : 'Students'} {sortOrder === 'asc' ? '↑' : '↓'}
          </Text>
        </TouchableOpacity>
        {(searchQuery || filterPanel !== 'all' || filterSupervisor !== 'all' || filterReviewerStatus !== 'all') && (
          <TouchableOpacity style={styles.clearFiltersButton} onPress={clearFilters}>
            <Text style={styles.clearFiltersText}>Clear Filters</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView 
        style={styles.content}
        scrollEventThrottle={400}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#2196F3" style={{ marginTop: 50 }} />
        ) : (
          <>
          {groups
            .filter(group => {
              const matchesSearch = searchQuery === '' || 
                group.groupId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.supervisor?.name.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesPanel = filterPanel === 'all' || group.panelNumber === filterPanel;
              const matchesSupervisor = filterSupervisor === 'all' || group.supervisor?._id === filterSupervisor;
              const matchesReviewerStatus = filterReviewerStatus === 'all' || 
                (filterReviewerStatus === 'complete' && group.reviewers?.length === 3) ||
                (filterReviewerStatus === 'incomplete' && (!group.reviewers || group.reviewers.length < 3)) ||
                (filterReviewerStatus === 'none' && (!group.reviewers || group.reviewers.length === 0));
              return matchesSearch && matchesPanel && matchesSupervisor && matchesReviewerStatus;
            })
            .sort((a, b) => {
              let compareA, compareB;
              if (sortBy === 'groupId') {
                compareA = a.groupId;
                compareB = b.groupId;
              } else if (sortBy === 'title') {
                compareA = a.title || a.groupId;
                compareB = b.title || b.groupId;
              } else if (sortBy === 'students') {
                compareA = a.students.length;
                compareB = b.students.length;
              }
              if (sortOrder === 'asc') {
                return compareA > compareB ? 1 : -1;
              } else {
                return compareA < compareB ? 1 : -1;
              }
            })
            .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
            .map((group) => {
              const isExpanded = expandedCards[group._id];
              return (
            <TouchableOpacity
              key={group._id}
              style={[
                styles.card,
                isExpanded && styles.cardExpanded
              ]}
              onPress={() => toggleCardExpanded(group._id)}
              activeOpacity={0.7}
            >
              <View style={{flex: 1}}>
              <View style={styles.cardHeader}>
                <View style={styles.cardHeaderLeft}>
                  <Text style={styles.groupTitle}>{group.title || group.groupId}</Text>
                  <View style={styles.groupMetaRow}>
                    <Text style={styles.groupId}>📋 {group.groupId}</Text>
                    <Text style={styles.groupPanelBadge}>Panel {group.panelNumber}</Text>
                  </View>
                </View>
                <View style={[
                  styles.reviewerBadge,
                  {backgroundColor: 
                    !group.reviewers || group.reviewers.length === 0 ? '#f44336' :
                    group.reviewers.length === 3 ? '#4CAF50' : '#FF9800'
                  }
                ]}>
                  <Text style={styles.reviewerBadgeText}>
                    {group.reviewers?.length || 0}/3
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>👨‍🏫 Supervisor:</Text>
                <Text style={styles.infoValue}>{group.supervisor?.name || 'Not Assigned'}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>👥 Students:</Text>
                <Text style={styles.infoValue}>{group.students.length}</Text>
              </View>

              {isExpanded && (
                <View style={styles.expandedContent}>
                  <View style={styles.divider} />
                  
                  <Text style={styles.expandedTitle}>📚 Students List</Text>
                  {group.students.map((student, index) => (
                    <View key={student.regNo} style={styles.studentRow}>
                      <Text style={styles.studentNumber}>{index + 1}.</Text>
                      <View style={{flex: 1}}>
                        <Text style={styles.studentName}>{student.name}</Text>
                        <Text style={styles.studentRegNo}>{student.regNo}</Text>
                      </View>
                    </View>
                  ))}

                  <Text style={[styles.expandedTitle, {marginTop: 16}]}>👨‍🏫 Assigned Reviewers</Text>
                  {group.reviewers && group.reviewers.length > 0 ? (
                    group.reviewers.map((reviewer, index) => (
                      <View key={reviewer._id} style={styles.reviewerRow}>
                        <Text style={styles.reviewerNumber}>{index + 1}.</Text>
                        <Text style={styles.reviewerName}>{reviewer.name}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.noDataText}>No reviewers assigned yet</Text>
                  )}
                </View>
              )}

              <View style={[styles.actionRow, {marginTop: isExpanded ? 16 : 12}]}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.primaryButton]}
                  onPress={(e) => {
                    e.stopPropagation();
                    openAssignModal(group);
                  }}
                >
                  <Text style={styles.actionButtonText}>👥 Assign Reviewers</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.dangerButton]}
                  onPress={(e) => {
                    e.stopPropagation();
                    deleteGroup(group._id);
                  }}
                >
                  <Text style={styles.actionButtonText}>🗑 Delete</Text>
                </TouchableOpacity>
              </View>
              </View>
            </TouchableOpacity>
          )})
          }
          
          {!loading && groups.length > 0 && (() => {
            const filteredGroups = groups.filter(group => {
              const matchesSearch = searchQuery === '' || 
                group.groupId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.supervisor?.name.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesPanel = filterPanel === 'all' || group.panelNumber === filterPanel;
              const matchesSupervisor = filterSupervisor === 'all' || group.supervisor?._id === filterSupervisor;
              const matchesReviewerStatus = filterReviewerStatus === 'all' || 
                (filterReviewerStatus === 'complete' && group.reviewers?.length === 3) ||
                (filterReviewerStatus === 'incomplete' && (!group.reviewers || group.reviewers.length < 3)) ||
                (filterReviewerStatus === 'none' && (!group.reviewers || group.reviewers.length === 0));
              return matchesSearch && matchesPanel && matchesSupervisor && matchesReviewerStatus;
            });
            const totalPages = Math.ceil(filteredGroups.length / itemsPerPage);
            const startIndex = (currentPage - 1) * itemsPerPage + 1;
            const endIndex = Math.min(currentPage * itemsPerPage, filteredGroups.length);
            
            return (
              <>
                <View style={styles.paginationContainer}>
                  <View style={styles.paginationInfo}>
                    <Text style={styles.paginationText}>
                      Showing {startIndex}-{endIndex} of {filteredGroups.length} groups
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

      {/* Advanced Filter Overlay */}
      <Modal
        visible={showFilterOverlay}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilterOverlay(false)}
      >
        <View style={styles.overlayContainer}>
          <View style={styles.overlayContent}>
            <View style={styles.overlayHeader}>
              <Text style={styles.overlayTitle}>Advanced Filters</Text>
              <TouchableOpacity onPress={() => setShowFilterOverlay(false)}>
                <Text style={styles.overlayClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.overlayBody}>
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Sort By</Text>
                <View style={styles.filterOptions}>
                  {['groupId', 'title', 'students'].map(option => (
                    <TouchableOpacity
                      key={option}
                      style={[styles.filterOption, sortBy === option && styles.filterOptionActive]}
                      onPress={() => setSortBy(option)}
                    >
                      <Text style={[styles.filterOptionText, sortBy === option && styles.filterOptionTextActive]}>
                        {option === 'groupId' ? 'Group ID' : option === 'title' ? 'Title' : 'Student Count'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Sort Order</Text>
                <View style={styles.filterOptions}>
                  <TouchableOpacity
                    style={[styles.filterOption, sortOrder === 'asc' && styles.filterOptionActive]}
                    onPress={() => setSortOrder('asc')}
                  >
                    <Text style={[styles.filterOptionText, sortOrder === 'asc' && styles.filterOptionTextActive]}>
                      ↑ Ascending
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.filterOption, sortOrder === 'desc' && styles.filterOptionActive]}
                    onPress={() => setSortOrder('desc')}
                  >
                    <Text style={[styles.filterOptionText, sortOrder === 'desc' && styles.filterOptionTextActive]}>
                      ↓ Descending
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Supervisor</Text>
                <View style={styles.filterOptions}>
                  <TouchableOpacity
                    style={[styles.filterOption, filterSupervisor === 'all' && styles.filterOptionActive]}
                    onPress={() => setFilterSupervisor('all')}
                  >
                    <Text style={[styles.filterOptionText, filterSupervisor === 'all' && styles.filterOptionTextActive]}>
                      All Supervisors
                    </Text>
                  </TouchableOpacity>
                  {Array.from(new Set(groups.map(g => g.supervisor).filter(Boolean))).map(sup => (
                    <TouchableOpacity
                      key={sup._id}
                      style={[styles.filterOption, filterSupervisor === sup._id && styles.filterOptionActive]}
                      onPress={() => setFilterSupervisor(sup._id)}
                    >
                      <Text style={[styles.filterOptionText, filterSupervisor === sup._id && styles.filterOptionTextActive]}>
                        {sup.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Reviewer Assignment Status</Text>
                <View style={styles.filterOptions}>
                  <TouchableOpacity
                    style={[styles.filterOption, filterReviewerStatus === 'all' && styles.filterOptionActive]}
                    onPress={() => setFilterReviewerStatus('all')}
                  >
                    <Text style={[styles.filterOptionText, filterReviewerStatus === 'all' && styles.filterOptionTextActive]}>
                      All Groups
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.filterOption, filterReviewerStatus === 'complete' && styles.filterOptionActive]}
                    onPress={() => setFilterReviewerStatus('complete')}
                  >
                    <Text style={[styles.filterOptionText, filterReviewerStatus === 'complete' && styles.filterOptionTextActive]}>
                      ✓ Complete (3/3)
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.filterOption, filterReviewerStatus === 'incomplete' && styles.filterOptionActive]}
                    onPress={() => setFilterReviewerStatus('incomplete')}
                  >
                    <Text style={[styles.filterOptionText, filterReviewerStatus === 'incomplete' && styles.filterOptionTextActive]}>
                      ⚠ Incomplete (1-2/3)
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.filterOption, filterReviewerStatus === 'none' && styles.filterOptionActive]}
                    onPress={() => setFilterReviewerStatus('none')}
                  >
                    <Text style={[styles.filterOptionText, filterReviewerStatus === 'none' && styles.filterOptionTextActive]}>
                      ✕ None (0/3)
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            <View style={styles.overlayFooter}>
              <TouchableOpacity
                style={styles.overlayButtonSecondary}
                onPress={clearFilters}
              >
                <Text style={styles.overlayButtonSecondaryText}>Clear All</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.overlayButtonPrimary}
                onPress={() => setShowFilterOverlay(false)}
              >
                <Text style={styles.overlayButtonPrimaryText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Reviewer Assignment Modal */}
      <Modal
        visible={assignModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setAssignModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Assign Reviewers to {selectedGroup?.groupId}
            </Text>
            <Text style={styles.modalSubtitle}>
              Select up to 3 reviewers (Selected: {selectedReviewers.length}/3)
            </Text>

            <ScrollView style={{ maxHeight: 400, marginVertical: 16 }}>
              {supervisors.map((supervisor) => {
                const isSelected = selectedReviewers.includes(supervisor._id);
                return (
                  <TouchableOpacity
                    key={supervisor._id}
                    style={[
                      styles.supervisorItem,
                      isSelected && styles.supervisorItemSelected
                    ]}
                    onPress={() => toggleReviewer(supervisor._id)}
                  >
                    <Text style={[
                      styles.supervisorName,
                      isSelected && styles.supervisorNameSelected
                    ]}>
                      {supervisor.name}
                    </Text>
                    <Text style={styles.supervisorEmail}>{supervisor.email}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setAssignModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSave]}
                onPress={saveReviewerAssignment}
              >
                <Text style={styles.modalButtonText}>Save Assignment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ManageGroups;
