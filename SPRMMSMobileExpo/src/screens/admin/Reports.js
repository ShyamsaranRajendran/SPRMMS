import React, { useState, useEffect } from 'react';
import {View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Share, TextInput} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import {ChevronLeft} from 'lucide-react-native';
import {styles} from '../../styles/styles';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const Reports = ({ token, onBack }) => {
  const [groups, setGroups] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedCards, setExpandedCards] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReview, setSelectedReview] = useState('all');
  const [sortBy, setSortBy] = useState('groupId');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filterPanel, setFilterPanel] = useState('all');
  const [filterReviewerStatus, setFilterReviewerStatus] = useState('all');
  const [panels, setPanels] = useState([]);
  
  // Background upload
  const [backgroundInfo, setBackgroundInfo] = useState(null);
  const [uploadingBackground, setUploadingBackground] = useState(false);

  useEffect(() => {
    fetchGroups();
    fetchReviews();
    fetchBackgroundInfo();
  }, []);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/admin/groups`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Fetch detailed data for each group
      const groupsWithData = await Promise.all(
        response.data.map(async (group) => {
          try {
            const reportResponse = await axios.get(`${API_URL}/admin/reports/group/${group._id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            return { ...group, reportData: reportResponse.data };
          } catch (error) {
            console.error(`Error fetching report for group ${group._id}:`, error.message);
            return { ...group, reportData: null };
          }
        })
      );
      
      setGroups(groupsWithData);
      
      // Extract unique panels
      const uniquePanels = [...new Set(groupsWithData.map(g => g.panelNumber).filter(p => p != null))].sort((a, b) => a - b);
      setPanels(uniquePanels);
    } catch (error) {
      console.error('Error loading groups:', error);
      Alert.alert('Error', `Failed to load groups: ${error.message}`);
      setGroups([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/reviews`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const fetchBackgroundInfo = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/settings/background`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBackgroundInfo(response.data);
    } catch (error) {
      console.error('Error fetching background info:', error);
    }
  };

  const handleUploadBackground = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/jpg', 'image/png'],
        copyToCacheDirectory: true
      });

      if (result.canceled) {
        return;
      }

      setUploadingBackground(true);

      const file = result.assets[0];
      const formData = new FormData();
      formData.append('background', {
        uri: file.uri,
        type: file.mimeType || 'image/jpeg',
        name: file.name
      });

      const response = await axios.post(`${API_URL}/admin/settings/background`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      Alert.alert('Success', 'PDF background uploaded successfully!');
      fetchBackgroundInfo();
    } catch (error) {
      console.error('Error uploading background:', error);
      Alert.alert('Error', `Failed to upload background: ${error.message}`);
    } finally {
      setUploadingBackground(false);
    }
  };

  const generateReportText = (group, reviewFilter = 'all') => {
    const data = group.reportData;
    if (!data) return '';

    let report = `====================================\n`;
    report += `PROJECT REVIEW REPORT\n`;
    report += `====================================\n\n`;
    report += `Group: ${group.groupId}\n`;
    report += `Title: ${group.title}\n`;
    report += `Panel: ${group.panelNumber}\n`;
    
    if (reviewFilter !== 'all') {
      const review = reviews.find(r => r._id === reviewFilter);
      report += `Review Filter: ${review?.reviewName || 'Unknown'}\n`;
    }
    
    report += `Generated: ${new Date().toLocaleDateString()}\n\n`;
    report += `====================================\n`;
    report += `STUDENTS & MARKS\n`;
    report += `====================================\n\n`;

    data.students?.forEach((student, idx) => {
      report += `${idx + 1}. ${student.name} (${student.regNo})\n`;
      report += `   ${'-'.repeat(50)}\n`;
      
      // Filter marks by review if specified
      let studentMarks = student.marks || [];
      if (reviewFilter !== 'all') {
        const review = reviews.find(r => r._id === reviewFilter);
        studentMarks = studentMarks.filter(mark => mark.reviewName === review?.reviewName);
      }
      
      studentMarks.forEach((mark, mIdx) => {
        report += `\n   Review: ${mark.reviewName}\n`;
        report += `   Reviewer: ${mark.reviewer}\n`;
        report += `   Date: ${new Date(mark.submittedAt).toLocaleDateString()}\n\n`;
        report += `   Marks Breakdown:\n`;
        
        // Use marking criteria if available, otherwise use default
        const criteria = mark.markingCriteria || [
          { name: 'System Study', fieldKey: 'systemStudy', maxMarks: 20 },
          { name: 'Dataset Selection', fieldKey: 'datasetSelection', maxMarks: 20 },
          { name: 'Module Implementation', fieldKey: 'moduleImplementation', maxMarks: 30 },
          { name: 'Presentation Skills', fieldKey: 'presentationSkills', maxMarks: 20 },
          { name: 'Q&A Session', fieldKey: 'qaSession', maxMarks: 10 }
        ];
        
        criteria.forEach(c => {
          const markValue = mark.marks[c.fieldKey] || 0;
          report += `   • ${c.name}: ${markValue}/${c.maxMarks}\n`;
        });
        
        report += `   ────────────────────────────\n`;
        report += `   TOTAL: ${mark.total}/100\n\n`;
        
        if (mark.comments) {
          report += `   Comments:\n`;
          report += `   "${mark.comments}"\n\n`;
        }
      });
      
      if (reviewFilter === 'all' && student.averageScore !== undefined) {
        report += `   ═══════════════════════════\n`;
        report += `   AVERAGE SCORE: ${student.averageScore.toFixed(2)}/100\n`;
        report += `   ═══════════════════════════\n`;
      }
      report += `\n\n`;
    });

    report += `====================================\n`;
    report += `END OF REPORT\n`;
    report += `====================================\n`;

    return report;
  };

  const handleDownloadReport = async (group) => {
    try {
      const reportText = generateReportText(group, selectedReview);
      
      const reviewSuffix = selectedReview !== 'all' 
        ? `_${reviews.find(r => r._id === selectedReview)?.reviewName || 'Review'}` 
        : '';
      
      await Share.share({
        message: reportText,
        title: `${group.groupId}${reviewSuffix}_Report.txt`
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share report');
    }
  };

  const handleDownloadWordReport = async (group) => {
    try {
      Alert.alert(
        'Download PDF Report',
        'Generating PDF with background...',
        [{ text: 'OK' }]
      );

      const reviewParam = selectedReview !== 'all' ? `&reviewId=${selectedReview}` : '';
      const url = `${API_URL}/admin/reports/group/${group._id}/pdf?token=${token}${reviewParam}`;
      
      // Define file path
      const fileName = `${group.groupId}_Report_${new Date().getTime()}.pdf`;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      // Download the file
      const downloadResumable = FileSystem.createDownloadResumable(
        url,
        fileUri,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const { uri } = await downloadResumable.downloadAsync();
      
      // Share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save PDF Report',
          UTI: 'com.adobe.pdf'
        });
        Alert.alert('Success', 'PDF report downloaded successfully!');
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Failed to download PDF. ' + (error.message || ''));
    }
  };

  const toggleCardExpanded = (groupId) => {
    setExpandedCards(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterPanel('all');
    setFilterReviewerStatus('all');
    setSortBy('groupId');
    setSortOrder('asc');
    setCurrentPage(1);
  };

  const getFilteredGroups = () => {
    return groups.filter(group => {
      // Search filter
      const matchesSearch = searchQuery === '' || 
        (group.groupId && group.groupId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (group.title && group.title.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Panel filter
      const matchesPanel = filterPanel === 'all' || group.panelNumber === parseInt(filterPanel);
      
      // Reviewer status filter
      const matchesReviewerStatus = filterReviewerStatus === 'all' || 
        (filterReviewerStatus === 'complete' && group.reviewers?.length === 3) ||
        (filterReviewerStatus === 'incomplete' && (!group.reviewers || group.reviewers.length < 3) && group.reviewers?.length > 0) ||
        (filterReviewerStatus === 'none' && (!group.reviewers || group.reviewers.length === 0));
      
      return matchesSearch && matchesPanel && matchesReviewerStatus;
    }).sort((a, b) => {
      let compareA, compareB;
      
      if (sortBy === 'groupId') {
        compareA = a.groupId || '';
        compareB = b.groupId || '';
      } else if (sortBy === 'title') {
        compareA = a.title || '';
        compareB = b.title || '';
      } else if (sortBy === 'students') {
        compareA = a.reportData?.students?.length || 0;
        compareB = b.reportData?.students?.length || 0;
      } else if (sortBy === 'avgScore') {
        const avgA = a.reportData?.students?.length > 0 
          ? a.reportData.students.reduce((sum, s) => sum + (s.averageScore || 0), 0) / a.reportData.students.length 
          : 0;
        const avgB = b.reportData?.students?.length > 0 
          ? b.reportData.students.reduce((sum, s) => sum + (s.averageScore || 0), 0) / b.reportData.students.length 
          : 0;
        compareA = avgA;
        compareB = avgB;
      } else if (sortBy === 'panel') {
        compareA = a.panelNumber || 0;
        compareB = b.panelNumber || 0;
      }
      
      if (sortOrder === 'asc') {
        return compareA > compareB ? 1 : -1;
      } else {
        return compareA < compareB ? 1 : -1;
      }
    });
  };

  const handleViewDetails = (groupId) => {
    setExpandedGroup(expandedGroup === groupId ? null : groupId);
  };

  const renderGroupCard = (group) => {
    if (!group) return null;
    
    const isExpanded = expandedCards[group._id];
    const data = group.reportData;
    
    return (
      <TouchableOpacity
        key={group._id}
        style={[styles.card, isExpanded && styles.cardExpanded]}
        onPress={() => toggleCardExpanded(group._id)}
        activeOpacity={0.7}
      >
        <View style={{flex: 1}}>
          {/* Group Header */}
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <Text style={styles.groupTitle}>📁 {group.groupId || 'No ID'}</Text>
              <Text style={styles.groupId}>{group.title || 'No Title'}</Text>
            </View>
          </View>

          {/* Quick Stats */}
          {data && (
            <View style={{flexDirection: 'row', justifyContent: 'space-around', marginVertical: 12, paddingVertical: 12, backgroundColor: '#f8f9fa', borderRadius: 8}}>
              <View style={{alignItems: 'center'}}>
                <Text style={{fontSize: 20, fontWeight: 'bold', color: '#2196F3'}}>{data.students?.length || 0}</Text>
                <Text style={{fontSize: 12, color: '#666', marginTop: 4}}>Students</Text>
              </View>
              <View style={{width: 1, backgroundColor: '#ddd'}} />
              <View style={{alignItems: 'center'}}>
                <Text style={{fontSize: 20, fontWeight: 'bold', color: '#4CAF50'}}>{data.students?.reduce((sum, s) => sum + (s.marks?.length || 0), 0)}</Text>
                <Text style={{fontSize: 12, color: '#666', marginTop: 4}}>Reviews</Text>
              </View>
              <View style={{width: 1, backgroundColor: '#ddd'}} />
              <View style={{alignItems: 'center'}}>
                <Text style={{fontSize: 20, fontWeight: 'bold', color: '#FF9800'}}>
                  {data.students?.length > 0 ? 
                    (data.students.reduce((sum, s) => sum + (s.averageScore || 0), 0) / data.students.length).toFixed(1) 
                    : '0.0'}
                </Text>
                <Text style={{fontSize: 12, color: '#666', marginTop: 4}}>Avg Score</Text>
              </View>
            </View>
          )}

          {/* Supervisor and Reviewers Info */}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>👨‍🏫 Supervisor:</Text>
            <Text style={styles.infoValue}>{group.supervisor?.name || 'Not Assigned'}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>👥 Reviewers:</Text>
            <Text style={styles.infoValue}>{group.reviewers?.length || 0}/3 assigned</Text>
          </View>

          {/* Expanded Details */}
          {isExpanded && (
            <View style={styles.expandedContent}>
              <View style={styles.divider} />
              
              <Text style={styles.expandedTitle}>📋 Group Details</Text>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Panel Number:</Text>
                <Text style={styles.infoValue}>{group.panelNumber || 'N/A'}</Text>
              </View>

              {group.reviewers && group.reviewers.length > 0 && (
                <>
                  <Text style={[styles.expandedTitle, {marginTop: 16}]}>👨‍🏫 Assigned Reviewers</Text>
                  {group.reviewers.map((reviewer, index) => (
                    <View key={reviewer._id} style={styles.reviewerRow}>
                      <Text style={styles.reviewerNumber}>{index + 1}.</Text>
                      <View style={{flex: 1}}>
                        <Text style={styles.reviewerName}>{reviewer.name}</Text>
                        <Text style={styles.studentRegNo}>{reviewer.email}</Text>
                      </View>
                    </View>
                  ))}
                </>
              )}

              {data && data.students && (
                <>
                  <Text style={[styles.expandedTitle, {marginTop: 16}]}>📚 Students List</Text>
                  {data.students.map((student, index) => (
                    <View key={student.regNo} style={styles.studentRow}>
                      <Text style={styles.studentNumber}>{index + 1}.</Text>
                      <View style={{flex: 1}}>
                        <Text style={styles.studentName}>{student.name}</Text>
                        <Text style={styles.studentRegNo}>{student.regNo}</Text>
                      </View>
                      {student.averageScore !== undefined && (
                        <Text style={{fontSize: 14, fontWeight: '600', color: '#4CAF50'}}>
                          {student.averageScore.toFixed(1)}
                        </Text>
                      )}
                    </View>
                  ))}
                </>
              )}
            </View>
          )}

          {/* Action Button - PDF Download */}
          <View style={[styles.actionRow, {marginTop: isExpanded ? 16 : 12}]}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.primaryButton, {flex: 1}]}
              onPress={(e) => {
                e.stopPropagation();
                handleDownloadWordReport(group);
              }}
            >
              <Text style={styles.actionButtonText}>📕 Download PDF</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerSection}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft color="#007AFF" size={20} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reports</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by Group ID or Title..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchButton}>
              <Text style={styles.clearSearchIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Sort and Filter Bar */}
      <View style={styles.sortBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexDirection: 'row'}}>
          {/* Sort Options */}
          <TouchableOpacity
            style={[styles.filterChip, sortBy === 'groupId' && styles.filterChipActive]}
            onPress={() => {
              if (sortBy === 'groupId') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('groupId');
                setSortOrder('asc');
              }
            }}
          >
            <Text style={[styles.filterChipText, sortBy === 'groupId' && styles.filterChipTextActive]}>
              Group ID {sortBy === 'groupId' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, sortBy === 'title' && styles.filterChipActive]}
            onPress={() => {
              if (sortBy === 'title') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('title');
                setSortOrder('asc');
              }
            }}
          >
            <Text style={[styles.filterChipText, sortBy === 'title' && styles.filterChipTextActive]}>
              Title {sortBy === 'title' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, sortBy === 'students' && styles.filterChipActive]}
            onPress={() => {
              if (sortBy === 'students') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('students');
                setSortOrder('asc');
              }
            }}
          >
            <Text style={[styles.filterChipText, sortBy === 'students' && styles.filterChipTextActive]}>
              Students {sortBy === 'students' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, sortBy === 'avgScore' && styles.filterChipActive]}
            onPress={() => {
              if (sortBy === 'avgScore') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('avgScore');
                setSortOrder('asc');
              }
            }}
          >
            <Text style={[styles.filterChipText, sortBy === 'avgScore' && styles.filterChipTextActive]}>
              Avg Score {sortBy === 'avgScore' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, sortBy === 'panel' && styles.filterChipActive]}
            onPress={() => {
              if (sortBy === 'panel') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('panel');
                setSortOrder('asc');
              }
            }}
          >
            <Text style={[styles.filterChipText, sortBy === 'panel' && styles.filterChipTextActive]}>
              Panel {sortBy === 'panel' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Text>
          </TouchableOpacity>

          {/* Panel Filter */}
          <TouchableOpacity
            style={[styles.filterChip, filterPanel === 'all' && styles.filterChipActive]}
            onPress={() => setFilterPanel('all')}
          >
            <Text style={[styles.filterChipText, filterPanel === 'all' && styles.filterChipTextActive]}>All Panels</Text>
          </TouchableOpacity>

          {panels.map(panel => (
            <TouchableOpacity
              key={panel}
              style={[styles.filterChip, filterPanel === panel.toString() && styles.filterChipActive]}
              onPress={() => setFilterPanel(panel.toString())}
            >
              <Text style={[styles.filterChipText, filterPanel === panel.toString() && styles.filterChipTextActive]}>
                Panel {panel}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Reviewer Status Filter */}
          <TouchableOpacity
            style={[styles.filterChip, filterReviewerStatus === 'all' && styles.filterChipActive]}
            onPress={() => setFilterReviewerStatus('all')}
          >
            <Text style={[styles.filterChipText, filterReviewerStatus === 'all' && styles.filterChipTextActive]}>All Status</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, filterReviewerStatus === 'complete' && styles.filterChipActive]}
            onPress={() => setFilterReviewerStatus('complete')}
          >
            <Text style={[styles.filterChipText, filterReviewerStatus === 'complete' && styles.filterChipTextActive]}>3/3 Reviewers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, filterReviewerStatus === 'incomplete' && styles.filterChipActive]}
            onPress={() => setFilterReviewerStatus('incomplete')}
          >
            <Text style={[styles.filterChipText, filterReviewerStatus === 'incomplete' && styles.filterChipTextActive]}>Incomplete</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, filterReviewerStatus === 'none' && styles.filterChipActive]}
            onPress={() => setFilterReviewerStatus('none')}
          >
            <Text style={[styles.filterChipText, filterReviewerStatus === 'none' && styles.filterChipTextActive]}>No Reviewers</Text>
          </TouchableOpacity>

          {/* Clear Filters */}
          {(searchQuery || filterPanel !== 'all' || filterReviewerStatus !== 'all' || sortBy !== 'groupId') && (
            <TouchableOpacity style={styles.clearFilterChip} onPress={clearFilters}>
              <Text style={styles.clearFilterChipText}>✕ Clear</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>

      <ScrollView style={styles.content}>
        {/* PDF Background Upload Section */}
        <View style={{
          margin: 16,
          padding: 16,
          backgroundColor: '#fff',
          borderRadius: 12,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: '600', color: '#333', flex: 1 }}>
              📄 PDF Background Settings
            </Text>
          </View>
          
          {backgroundInfo && (
            <View style={{ marginBottom: 12, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 8 }}>
              <Text style={{ fontSize: 14, color: '#666', marginBottom: 4 }}>
                Status: {backgroundInfo.hasCustomBackground 
                  ? `✅ Custom background uploaded` 
                  : '📋 Using original default'}
              </Text>
              {backgroundInfo.originalName && (
                <Text style={{ fontSize: 12, color: '#999', marginBottom: 2 }}>
                  Original: {backgroundInfo.originalName}
                </Text>
              )}
              {backgroundInfo.uploadedAt && (
                <Text style={{ fontSize: 12, color: '#999' }}>
                  Uploaded: {new Date(backgroundInfo.uploadedAt).toLocaleDateString()} at {new Date(backgroundInfo.uploadedAt).toLocaleTimeString()}
                </Text>
              )}
            </View>
          )}
          
          <TouchableOpacity
            style={{
              backgroundColor: uploadingBackground ? '#ccc' : '#007AFF',
              paddingVertical: 12,
              paddingHorizontal: 20,
              borderRadius: 8,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center'
            }}
            onPress={handleUploadBackground}
            disabled={uploadingBackground}
          >
            {uploadingBackground ? (
              <>
                <ActivityIndicator size="small" color="#fff" style={{ marginRight: 8 }} />
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
                  Uploading...
                </Text>
              </>
            ) : (
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
                📤 Upload New Background
              </Text>
            )}
          </TouchableOpacity>
          
          <Text style={{ fontSize: 12, color: '#999', marginTop: 8, textAlign: 'center' }}>
            Accepts JPG and PNG images (max 5MB){'\n'}
            New upload will replace the current default background
          </Text>
        </View>

        {loading ? (
          <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100}}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={{marginTop: 16, color: '#666'}}>Loading groups...</Text>
          </View>
        ) : groups.length === 0 ? (
          <View style={{padding: 20, alignItems: 'center', marginTop: 50}}>
            <Text style={{fontSize: 48, marginBottom: 16}}>📭</Text>
            <Text style={{fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 8}}>No Groups Found</Text>
            <Text style={{fontSize: 14, color: '#666', marginBottom: 16}}>No groups available in the system</Text>
            <Text style={{fontSize: 12, color: '#999'}}>Make sure the backend server is running</Text>
          </View>
        ) : (
          <>
            {getFilteredGroups().length === 0 ? (
              <View style={{padding: 20, alignItems: 'center', marginTop: 50}}>
                <Text style={{fontSize: 48, marginBottom: 16}}>🔍</Text>
                <Text style={{fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 8}}>No matches found</Text>
                <Text style={{fontSize: 14, color: '#666'}}>Try adjusting your search or filters</Text>
              </View>
            ) : (
              <>
                {getFilteredGroups()
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map(group => renderGroupCard(group))}
                
                {(() => {
                  const filteredGroups = getFilteredGroups();
                  const totalPages = Math.ceil(filteredGroups.length / itemsPerPage);
                  const startIndex = (currentPage - 1) * itemsPerPage + 1;
                  const endIndex = Math.min(currentPage * itemsPerPage, filteredGroups.length);
                  
                  return (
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
                  );
                })()}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Reports;
