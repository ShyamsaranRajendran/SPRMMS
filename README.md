# Smart Project Review & Mark Management System (SPRMMS)

A complete mobile application for automating project review evaluation and mark entry process for engineering colleges.

## 🚀 Features

### For Admin

- Dashboard with statistics
- Create and manage student groups
- Add reviewers, supervisors, and students
- Assign reviewers to groups
- Generate comprehensive reports
- View analytics and charts
- Audit logs for all activities

### For Reviewers

- View assigned groups
- Create reviews (Review I, II, III)
- Enter marks for students across 5 criteria:
  - System Study (20 marks)
  - Dataset Selection (20 marks)
  - Module Implementation (30 marks)
  - Presentation Skill (20 marks)
  - Q&A (10 marks)
- Auto-calculation of total marks
- Add comments for each student
- Mark validation

### For Supervisors

- View supervised groups
- Monitor reviews
- Approve completed reviews
- Enter marks and comments

### For Students

- View group information
- View marks from all reviews
- See reviewer-wise breakdown
- View average scores
- Read reviewer comments

## 🛠️ Tech Stack

### Backend

- Node.js + Express
- MongoDB (Mongoose)
- JWT Authentication
- bcryptjs for password hashing

### Mobile (React Native)

- React Navigation
- React Native Paper (UI Components)
- Axios (API calls)
- AsyncStorage (Local storage)
- React Native Chart Kit (Analytics)

## 📦 Installation & Setup

### Prerequisites

- Node.js (v16+)
- MongoDB (Running on localhost:27017)
- React Native development environment setup
- Android Studio / Xcode

### Backend Setup

1. Navigate to backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:
   Edit `.env` file with your settings (already created)

4. Start MongoDB:

```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongodb
```

5. Seed the database with dummy data:

```bash
npm run seed
```

6. Start the backend server:

```bash
npm run dev
```

Server will run on `http://localhost:5000`

### Mobile App Setup

1. Navigate to mobile folder:

```bash
cd mobile
```

2. Install dependencies:

```bash
npm install
```

3. Update API URL:
   Edit `mobile/src/services/api.js` and replace `192.168.1.100` with your computer's IP address:

```javascript
const API_URL = "http://YOUR_IP_ADDRESS:5000/api";
```

To find your IP:

- Windows: `ipconfig` (look for IPv4 Address)
- Mac/Linux: `ifconfig` (look for inet)

4. Install React Native dependencies:

```bash
# For iOS (Mac only)
cd ios && pod install && cd ..

# Not needed for Android
```

5. Start Metro bundler:

```bash
npm start
```

6. Run on device/emulator:

```bash
# Android
npm run android

# iOS (Mac only)
npm run ios
```

## 👤 Test Credentials

After seeding the database, you can use these credentials:

| Role         | Email                   | Password      | Notes              |
| ------------ | ----------------------- | ------------- | ------------------ |
| Admin        | admin@kongu.edu         | admin123      | Full system access |
| Reviewer 1   | reviewer1@kongu.edu     | reviewer123   | Dr. Rajesh Kumar   |
| Reviewer 2   | reviewer2@kongu.edu     | reviewer123   | Dr. Priya Sharma   |
| Supervisor 1 | supervisor1@kongu.edu   | supervisor123 | Dr. Anand Krishnan |
| Supervisor 2 | supervisor2@kongu.edu   | supervisor123 | Dr. Meena Lakshmi  |
| Student 1    | arun@student.kongu.edu  | student123    | RegNo: 21CS101     |
| Student 2    | divya@student.kongu.edu | student123    | RegNo: 21CS102     |

## 📱 App Usage Flow

### Admin Workflow

1. Login as Admin
2. Create student groups (Groups tab)
3. Add users (Users tab)
4. Assign reviewers to groups
5. View reports and analytics (Reports tab)

### Reviewer Workflow

1. Login as Reviewer
2. View assigned groups
3. Select a group
4. Create a review (Review I, II, or III)
5. Enter marks for each student
6. System auto-calculates total
7. Add comments
8. Submit marks

### Student Workflow

1. Login as Student
2. View group details
3. View marks from all reviews
4. See breakdown by criteria
5. Read reviewer comments

## 🗄️ Database Schema

### Users Collection

- name, email, password (hashed)
- role: admin | reviewer | supervisor | student
- regNo (for students)
- signatureImage (optional)

### StudentGroups Collection

- groupId, title
- supervisor (ref: User)
- reviewers (array of User refs)
- students (array with regNo, name, userId)

### Reviews Collection

- group (ref: StudentGroup)
- reviewNo: 1 | 2 | 3
- status: pending | in-progress | completed
- date

### Marks Collection

- review (ref: Review)
- reviewer (ref: User)
- student (regNo, name)
- marks (object with 5 criteria)
- total (auto-calculated)
- comments

### AuditLogs Collection

- user, action, entity, entityId
- changes, timestamp

## 🔒 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcryptjs
- Protected API routes
- Audit logging for all modifications
- Input validation

## 📊 API Endpoints

### Authentication

- POST `/api/auth/login` - User login
- POST `/api/auth/register` - Register user

### Admin Routes (Protected)

- GET `/api/admin/dashboard` - Dashboard stats
- GET `/api/admin/groups` - List all groups
- POST `/api/admin/groups` - Create group
- GET `/api/admin/users` - List users by role
- POST `/api/admin/users` - Create user
- GET `/api/admin/reports` - Get reports
- POST `/api/admin/groups/:id/reviewers` - Assign reviewers

### Reviewer Routes (Protected)

- GET `/api/reviewer/groups` - Get assigned groups
- GET `/api/reviewer/groups/:id/reviews` - Get group reviews
- POST `/api/reviewer/groups/:groupId/reviews` - Create review
- POST `/api/reviewer/reviews/:reviewId/marks` - Submit marks
- GET `/api/reviewer/reviews/:reviewId/marks` - Get review marks
- PUT `/api/reviewer/marks/:id` - Update marks

### Student Routes (Protected)

- GET `/api/student/my-group` - Get student's group
- GET `/api/student/my-marks` - Get all marks
- GET `/api/student/reviews/:reviewId/marks` - Get review marks

### Supervisor Routes (Protected)

- GET `/api/supervisor/my-groups` - Get supervised groups
- PUT `/api/supervisor/reviews/:reviewId/approve` - Approve review

## 🎨 UI Screens

### Common

- Login Screen (with test credential buttons)

### Admin

- Dashboard (statistics cards)
- Manage Groups (list with add button)
- Add Group (form with students array)
- Manage Users (tabbed view: reviewers/supervisors/students)
- Add User (form with role selection)
- Reports (charts and analytics)

### Reviewer/Supervisor

- Dashboard (assigned groups list)
- Group Details (students, reviews)
- Mark Entry (student selector, marks inputs, auto-total)

### Student

- Dashboard (group info, marks history)
- Marks breakdown by review and reviewer

## 🐛 Troubleshooting

### Backend won't start

- Ensure MongoDB is running
- Check if port 5000 is available
- Verify .env file exists

### Mobile app can't connect to backend

- Update API_URL with correct IP address
- Ensure backend is running
- Check if phone and computer are on same network
- Disable firewall temporarily

### Database seed fails

- Clear existing data: Delete MongoDB database
- Restart MongoDB service
- Run seed command again

## 📝 Future Enhancements

- PDF generation for mark sheets
- Excel export for reports
- Email notifications
- Digital signature support
- File upload for project documents
- Push notifications
- Offline mode support
- Biometric authentication

## 🤝 Contributing

This is a project for Kongu Engineering College - CSE Department.

## 📄 License

This project is for educational purposes.

## 👥 Credits

Developed for automating the manual project review process at engineering colleges.

---

**Note:** Replace IP addresses and MongoDB URIs as per your environment before running the app.
"# SPRMMS" 
