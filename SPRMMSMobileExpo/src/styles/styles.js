import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb'
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    height: 50
  },
  headerSection: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2
  },
  headerActions: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fafafa'
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    gap: 10,
    elevation: 3,
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4
  },
  filterButtonIcon: {
    fontSize: 18,
    color: '#fff'
  },
  filterButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
    textAlign: 'center',
    letterSpacing: 0.3
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  backButtonText: {
    color: '#2196F3',
    fontSize: 15,
    fontWeight: '600'
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    minWidth: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 }
  },
  logoutButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#FFEBEE',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  logoutButtonText: {
    color: '#f44336',
    fontSize: 13,
    fontWeight: '600'
  },
  content: {
    flex: 1,
    padding: 16
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  placeholderText: {
    fontSize: 16,
    color: '#999'
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    borderLeftWidth: 3,
    borderLeftColor: '#2196F3'
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12
  },
  cardHeaderLeft: {
    flex: 1,
    marginRight: 12
  },
  groupMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8
  },
  groupPanelBadge: {
    fontSize: 11,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    fontWeight: '600'
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 20,
    marginBottom: 16,
    elevation: 2
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8
  },
  groupId: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4
  },
  groupInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4
  },
  groupStatus: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 4,
    fontWeight: '500'
  },
  reviewInfo: {
    fontSize: 14,
    color: '#2196F3',
    marginTop: 4,
    fontWeight: '500'
  },
  inputGroup: {
    marginBottom: 16
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    color: '#333'
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top'
  },
  totalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2'
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2'
  },
  submitButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  buttonDisabled: {
    opacity: 0.6
  },
  actionButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 12
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16
  },
  welcomeSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#666'
  },
  sectionHeader: {
    marginBottom: 16
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 20,
    justifyContent: 'space-between'
  },
  statBox: {
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
    paddingVertical: 16
  },
  statBoxIcon: {
    fontSize: 40,
    marginBottom: 8
  },
  statBoxNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4
  },
  statBoxLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600'
  },
  modernStatCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderTopWidth: 4,
    borderTopColor: '#4CAF50',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  statCardIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12
  },
  statCardIcon: {
    fontSize: 32
  },
  statCardValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4
  },
  statCardLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8
  },
  statCardFooter: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    width: '100%',
    alignItems: 'center'
  },
  statCardTrend: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4CAF50'
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  statCardContent: {
    width: '100%',
    alignItems: 'center'
  },
  statCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 16
  },
  statCardPrimary: {
    borderTopWidth: 4,
    borderTopColor: '#4CAF50'
  },
  statCardSecondary: {
    borderTopWidth: 4,
    borderTopColor: '#2196F3'
  },
  statCardAccent: {
    borderTopWidth: 4,
    borderTopColor: '#9C27B0'
  },
  statCardHeader: {
    marginBottom: 12
  },
  statIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center'
  },
  statTrendBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  statTrendText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4CAF50'
  },
  statIcon: {
    fontSize: 28,
    color: '#fff'
  },
  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    marginTop: 8
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12
  },
  statProgressBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 2,
    overflow: 'hidden'
  },
  statProgressFill: {
    height: '100%',
    borderRadius: 2
  },
  quickActionsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 12
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  quickActionPrimary: {
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50'
  },
  quickActionSecondary: {
    borderLeftWidth: 3,
    borderLeftColor: '#2196F3'
  },
  quickActionAccent: {
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800'
  },
  quickActionIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  quickActionIcon: {
    fontSize: 24
  },
  quickActionText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
    textAlign: 'center'
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  searchInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  filterChips: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    maxHeight: 50
  },
  chip: {
    backgroundColor: '#f5f5f5',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  chipActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3'
  },
  chipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600'
  },
  chipTextActive: {
    color: '#fff'
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: 'flex-start'
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  menuIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  menuItemIcon: {
    fontSize: 20
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600'
  },
  menuItemSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 2
  },
  menuArrow: {
    fontSize: 24,
    color: '#ccc',
    fontWeight: '300'
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 8
  },
  reviewerName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12
  },
  marksDetail: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 12
  },
  markRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6
  },
  markLabel: {
    fontSize: 14,
    color: '#666'
  },
  markValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333'
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    marginTop: 8,
    paddingTop: 12
  },
  commentsSection: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 6
  },
  commentsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6
  },
  commentsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20
  },
  noDataText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20
  },
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    textAlign: 'center',
    marginBottom: 8
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32
  },
  form: {
    width: '100%'
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd'
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#999',
    fontSize: 12
  },
  quickLoginGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  quickButton: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  quickButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    maxWidth: 400
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center'
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center'
  },
  modalButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  pickerContainer: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    overflow: 'hidden'
  },
  picker: {
    height: 50,
    width: '100%'
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  checkboxItemSelected: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3'
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderRadius: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checkmark: {
    color: '#2196F3',
    fontSize: 16,
    fontWeight: 'bold'
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500'
  },
  checkboxSubLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20,
    textAlign: 'center'
  },
  emptyButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  studentNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16
  },
  navButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    minWidth: 100,
    alignItems: 'center'
  },
  navButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6
  },
  navButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  studentInfo: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 12
  },
  studentNumber: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4
  },
  studentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2
  },
  studentRegNo: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500'
  },
  reviewCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  },
  reviewCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  reviewName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1
  },
  reviewDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12
  },
  reviewButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center'
  },
  reviewButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  studentCard: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    marginBottom: 8,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3'
  },
  studentCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4
  },
  studentCardRegNo: {
    fontSize: 14,
    color: '#666'
  },
  studentCardEmail: {
    fontSize: 13,
    color: '#999',
    marginTop: 2
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%'
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center'
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center'
  },
  supervisorItem: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e0e0e0'
  },
  supervisorItemSelected: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3'
  },
  supervisorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4
  },
  supervisorNameSelected: {
    color: '#2196F3'
  },
  supervisorEmail: {
    fontSize: 13,
    color: '#666'
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 6
  },
  modalButtonCancel: {
    backgroundColor: '#f44336'
  },
  modalButtonSave: {
    backgroundColor: '#4CAF50'
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent'
  },
  tabActive: {
    borderBottomColor: '#2196F3'
  },
  tabText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500'
  },
  tabTextActive: {
    color: '#2196F3',
    fontWeight: '700'
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    padding: 8,
    borderRadius: 8,
    marginBottom: 16
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderRadius: 6,
    marginHorizontal: 4
  },
  filterTabActive: {
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2
  },
  filterTabText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500'
  },
  filterTabTextActive: {
    color: '#2196F3',
    fontWeight: '700'
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3'
  },
  historyHeader: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3
  },
  historyHeaderTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4
  },
  historyHeaderSubtitle: {
    fontSize: 13,
    color: '#666'
  },
  historyStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24
  },
  historyStatCard: {
    flex: 1,
    minWidth: '48%',
    maxWidth: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  historyStatNumber: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 8
  },
  historyStatLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
    textAlign: 'center'
  },
  historySection: {
    marginBottom: 12
  },
  historySectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2
  },
  historySectionSubtitle: {
    fontSize: 12,
    color: '#999'
  },
  historyEmptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 20
  },
  historyEmptyIcon: {
    fontSize: 48,
    marginBottom: 12
  },
  historyEmptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4
  },
  historyEmptyText: {
    fontSize: 13,
    color: '#999'
  },
  historyReviewCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3
  },
  historyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  historyCardLeft: {
    flex: 1,
    marginRight: 8,
    flexShrink: 1
  },
  historyReviewName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
    flexWrap: 'wrap',
    letterSpacing: 0.3
  },
  historyGroupId: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
    letterSpacing: 0.2
  },
  historyCompletedBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8
  },
  historyCompletedText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  historyGroupTitle: {
    fontSize: 16,
    color: '#444',
    marginBottom: 12,
    lineHeight: 22,
    flexWrap: 'wrap',
    fontWeight: '500'
  },
  historyInfoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  historyInfoItem: {
    flex: 1
  },
  historyInfoLabel: {
    fontSize: 11,
    color: '#888',
    marginBottom: 6,
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 0.5
  },
  historyInfoValue: {
    fontSize: 16,
    color: '#1a1a1a',
    fontWeight: '700',
    letterSpacing: 0.2
  },
  historyDateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  historyDate: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    letterSpacing: 0.2
  },
  historyFullCompleteBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  historyFullCompleteText: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '700'
  },
  historyTeamSection: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 8,
    marginTop: 8
  },
  historyTeamTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#555',
    marginBottom: 8,
    letterSpacing: 0.3
  },
  historyTeamList: {
    paddingLeft: 4
  },
  historyTeamMember: {
    fontSize: 14,
    color: '#444',
    marginBottom: 4,
    lineHeight: 20,
    fontWeight: '500'
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  statItem: {
    alignItems: 'center'
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4
  },
  statLabel: {
    fontSize: 12,
    color: '#666'
  },
  completionInfo: {
    backgroundColor: '#E8F5E9',
    padding: 8,
    borderRadius: 6,
    marginTop: 8
  },
  completionText: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '600'
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12
  },
  statusPending: {
    backgroundColor: '#FFF3E0'
  },
  statusProgress: {
    backgroundColor: '#E3F2FD'
  },
  statusCompleted: {
    backgroundColor: '#E8F5E9'
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize'
  },
  progressContainer: {
    marginTop: 8
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginTop: 4,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4
  },
  reviewerBadges: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  reviewerBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 11,
    color: '#1976D2',
    marginLeft: 6,
    marginTop: 4
  },
  emptyState: {
    padding: 40,
    alignItems: 'center'
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    marginTop: 8
  },
  // Report Styles
  reportSection: {
    padding: 16,
    backgroundColor: '#fff'
  },
  reportTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center'
  },
  reportSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center'
  },
  statCard: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3'
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333'
  },
  studentReportCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2
  },
  studentReportName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8
  },
  studentReportReg: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12
  },
  markDetailCard: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50'
  },
  markReviewer: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4
  },
  markReview: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8
  },
  markBreakdown: {
    marginTop: 8,
    marginBottom: 8
  },
  markItem: {
    fontSize: 13,
    color: '#555',
    marginBottom: 2
  },
  markTotal: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2196F3',
    marginTop: 4
  },
  markComments: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 4
  },
  averageCard: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 6,
    marginTop: 8
  },
  averageText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1976D2',
    textAlign: 'center'
  },
  reviewerReportCard: {
    backgroundColor: '#f9f9f9',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800'
  },
  reviewerReportName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4
  },
  reviewerReportCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2
  },
  reviewerReportAvg: {
    fontSize: 14,
    color: '#FF9800',
    fontWeight: 'bold'
  },
  groupDetailCard: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 1
  },
  groupDetailTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6
  },
  groupDetailInfo: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2
  },
  groupDetailAvg: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginTop: 4
  },
  filterSection: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    marginBottom: 12,
    backgroundColor: '#fff'
  },

  // Modern Reports Styles - Downloadable Group Reports
  modernHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 2,
    borderBottomColor: '#2196F3',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  modernBackButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2
  },
  backButtonIcon: {
    fontSize: 24,
    color: '#2196F3',
    fontWeight: 'bold'
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center'
  },
  modernHeaderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333'
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2
  },
  reportInfoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3'
  },
  reportInfoIcon: {
    fontSize: 24,
    marginRight: 12
  },
  reportInfoText: {
    flex: 1,
    fontSize: 14,
    color: '#1565C0',
    lineHeight: 20
  },
  searchFilterSection: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e0e0e0'
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 15,
    color: '#333'
  },
  searchClearButton: {
    padding: 8
  },
  searchClearText: {
    fontSize: 18,
    color: '#999',
    fontWeight: 'bold'
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12
  },
  filterItem: {
    flex: 1
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 6
  },
  filterPickerContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#2196F3',
    overflow: 'hidden'
  },
  filterPicker: {
    height: 45
  },
  clearFiltersButton: {
    backgroundColor: '#FFEBEE',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EF5350'
  },
  clearFiltersText: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '600'
  },
  resultsCountBanner: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3'
  },
  resultsCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555'
  },
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: 60
  },
  noResultsIcon: {
    fontSize: 64,
    marginBottom: 16
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8
  },
  noResultsSubtext: {
    fontSize: 14,
    color: '#999'
  },
  downloadActionBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    gap: 8,
    elevation: 3
  },
  actionBarButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0'
  },
  actionBarButtonActive: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336'
  },
  actionBarButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333'
  },
  actionBarButtonTextActive: {
    color: '#F44336'
  },
  actionBarButtonPrimary: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 3
  },
  actionBarButtonDisabled: {
    backgroundColor: '#BDBDBD',
    elevation: 0
  },
  actionBarButtonPrimaryText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff'
  },
  reportCheckboxContainer: {
    padding: 8,
    marginRight: 8
  },
  reportCheckbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#2196F3',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center'
  },
  reportCheckboxChecked: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3'
  },
  reportCheckboxCheck: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff'
  },
  reportGroupsList: {
    padding: 16
  },
  reportGroupCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  reportGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef'
  },
  reportGroupIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3
  },
  reportGroupIcon: {
    fontSize: 28
  },
  reportGroupInfo: {
    flex: 1,
    marginLeft: 16
  },
  reportGroupTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4
  },
  reportGroupSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4
  },
  reportGroupPanel: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: '600'
  },
  reportQuickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff'
  },
  reportQuickStatItem: {
    alignItems: 'center',
    flex: 1
  },
  reportQuickStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4
  },
  reportQuickStatLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600'
  },
  reportQuickStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e0e0e0'
  },
  reportActionButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0'
  },
  reportViewButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2
  },
  reportViewButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  reportDownloadButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2
  },
  reportDownloadButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  reportWordButton: {
    flex: 1,
    backgroundColor: '#1976D2',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2
  },
  reportWordButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  reportExpandedSection: {
    padding: 16,
    backgroundColor: '#fafafa',
    borderTopWidth: 2,
    borderTopColor: '#e0e0e0'
  },
  reportExpandedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16
  },
  reportStudentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2
  },
  reportStudentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#2196F3'
  },
  reportStudentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333'
  },
  reportStudentReg: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600'
  },
  reportMarkCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800'
  },
  reportMarkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  reportMarkReview: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333'
  },
  reportMarkTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8
  },
  reportMarkReviewer: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
    fontWeight: '600'
  },
  reportMarkBreakdown: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10
  },
  reportMarkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  reportMarkLabel: {
    fontSize: 13,
    color: '#555',
    flex: 1
  },
  reportMarkValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2196F3',
    minWidth: 50,
    textAlign: 'right'
  },
  reportCommentsBox: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800'
  },
  reportCommentsLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 6
  },
  reportCommentsText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
    fontStyle: 'italic'
  },
  reportStudentAverage: {
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    padding: 14,
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50'
  },
  reportStudentAverageLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32'
  },
  reportStudentAverageValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1B5E20'
  },
  // Enhanced ManageGroups Styles
  iconButton: {
    backgroundColor: '#f5f5f5',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center'
  },
  bulkActionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFB74D'
  },
  bulkActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E65100'
  },
  bulkButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginLeft: 8
  },
  bulkButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600'
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
    color: '#999'
  },
  clearButton: {
    padding: 4
  },
  filterBar: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 12
  },
  sortBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fafafa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  filterChipActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3'
  },
  filterChipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500'
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600'
  },
  clearFilterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    backgroundColor: '#f44336',
    borderRadius: 16
  },
  clearFilterChipText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '600'
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  sortText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500'
  },
  clearFiltersButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#f44336',
    borderRadius: 6
  },
  clearFiltersText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD'
  },
  cardExpanded: {
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6
  },
  checkboxContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10
  },
  checkboxSelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3'
  },
  reviewerBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    minWidth: 50,
    alignItems: 'center'
  },
  reviewerBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  infoLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
    width: 110
  },
  infoValue: {
    fontSize: 13,
    color: '#333',
    flex: 1
  },
  expandedContent: {
    marginTop: 12
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 12
  },
  expandedTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 8
  },
  studentRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    marginBottom: 6
  },
  studentNumber: {
    fontSize: 13,
    color: '#999',
    marginRight: 8,
    minWidth: 20
  },
  studentName: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500'
  },
  studentRegNo: {
    fontSize: 11,
    color: '#666',
    marginTop: 2
  },
  reviewerRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#E3F2FD',
    borderRadius: 6,
    marginBottom: 6
  },
  reviewerNumber: {
    fontSize: 13,
    color: '#1976D2',
    marginRight: 8,
    minWidth: 20
  },
  reviewerName: {
    fontSize: 13,
    color: '#1976D2',
    fontWeight: '500'
  },
  noDataText: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  primaryButton: {
    backgroundColor: '#2196F3',
    flex: 1,
    marginRight: 8
  },
  dangerButton: {
    backgroundColor: '#f44336',
    flex: 1
  },
  overlayContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  overlayContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    elevation: 8
  },
  overlayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  overlayTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  overlayClose: {
    fontSize: 24,
    color: '#999',
    fontWeight: '300'
  },
  overlayBody: {
    padding: 20
  },
  filterSection: {
    marginBottom: 24
  },
  filterLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12
  },
  filterOptions: {
    gap: 8
  },
  filterOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  filterOptionActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3'
  },
  filterOptionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500'
  },
  filterOptionTextActive: {
    color: '#fff',
    fontWeight: '600'
  },
  overlayFooter: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12
  },
  overlayButtonSecondary: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  overlayButtonSecondaryText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600'
  },
  overlayButtonPrimary: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#2196F3',
    borderRadius: 8,
    alignItems: 'center'
  },
  overlayButtonPrimaryText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600'
  },
  paginationContainer: {
    marginTop: 20,
    marginBottom: 20,
    paddingHorizontal: 4
  },
  paginationInfo: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12
  },
  paginationText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    marginBottom: 4
  },
  paginationPageText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '400'
  },
  paginationControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8
  },
  paginationButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3
  },
  paginationButtonDisabled: {
    backgroundColor: '#e0e0e0',
    elevation: 0
  },
  paginationButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600'
  },
  paginationButtonTextDisabled: {
    color: '#999'
  },
  // ManageGroups specific styles
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12
  },
  cardHeaderLeft: {
    flex: 1,
    marginRight: 12
  },
  groupMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
    flexWrap: 'wrap'
  },
  groupPanelBadge: {
    fontSize: 11,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    fontWeight: '600'
  },
  clearSearchButton: {
    padding: 6,
    marginLeft: 4
  },
  clearSearchIcon: {
    color: '#999',
    fontSize: 18,
    fontWeight: '300'
  },
  
  // Clean Dashboard Styles
  cleanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    height: 56
  },
  cleanHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.3
  },
  cleanHeaderSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2
  },
  cleanLogoutButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modernLogoutBtn: {
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca'
  },
  modernLogoutText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ef4444',
    letterSpacing: 0.2
  },
  cleanContent: {
    flex: 1,
    backgroundColor: '#f9fafb',
    paddingTop: 16
  },
  cleanStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 20
  },
  cleanStatCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  gradientStatCard: {
    width: '48%',
    borderRadius: 14,
    padding: 14,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    minHeight: 110
  },
  statCardIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10
  },
  gradientStatValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
    letterSpacing: -0.5
  },
  gradientStatLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600'
  },
  cleanStatIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  cleanStatValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
    letterSpacing: -0.5
  },
  cleanStatLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500'
  },
  cleanSectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 10,
    marginTop: 2
  },
  cleanSectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.3
  },
  cleanQuickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 20
  },
  cleanQuickActionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4
  },
  cleanQuickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10
  },
  cleanQuickActionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center'
  },
  cleanActionsList: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 20
  },
  cleanActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4
  },
  cleanActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  cleanActionContent: {
    flex: 1
  },
  cleanActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2
  },
  cleanActionSubtitle: {
    fontSize: 11,
    color: '#6b7280'
  },
  
  // Modern Form Styles
  modernFormHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb'
  },
  modernBackButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  modernHeaderBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#2563eb10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  modernHeaderTextContainer: {
    flex: 1
  },
  modernHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2
  },
  modernHeaderSubtitle: {
    fontSize: 12,
    color: '#6b7280'
  },
  modernFormSection: {
    marginTop: 20
  },
  modernSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8
  },
  modernSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase'
  },
  modernFormCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  modernInputGroup: {
    marginBottom: 16
  },
  modernInputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8
  },
  modernInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10
  },
  modernInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    padding: 0
  },
  modernSubmitButtonContainer: {
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6
  },
  modernSubmitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8
  },
  modernSubmitButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.3
  }
});
