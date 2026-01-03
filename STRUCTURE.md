# 📋 Project Structure

```
d:\Mobile\Review\
│
├── backend/                      # Node.js + Express Backend
│   ├── models/                   # Mongoose Models
│   │   ├── User.js              # User model (admin, reviewer, supervisor, student)
│   │   ├── StudentGroup.js      # Student groups model
│   │   ├── Review.js            # Review sessions model
│   │   ├── Mark.js              # Marks/grades model
│   │   └── AuditLog.js          # Audit trail model
│   │
│   ├── routes/                  # API Routes
│   │   ├── authRoutes.js       # Login, authentication
│   │   ├── adminRoutes.js      # Admin CRUD operations
│   │   ├── reviewerRoutes.js   # Reviewer mark entry
│   │   ├── studentRoutes.js    # Student view marks
│   │   └── supervisorRoutes.js # Supervisor operations
│   │
│   ├── middleware/
│   │   └── auth.js             # JWT authentication & authorization
│   │
│   ├── server.js               # Express server setup
│   ├── seedData.js             # Dummy data seeder
│   ├── package.json
│   ├── .env                    # Environment variables
│   ├── .gitignore
│   └── start.ps1               # Startup script
│
├── mobile/                     # React Native Mobile App
│   ├── src/
│   │   ├── navigation/
│   │   │   └── AppNavigator.js # Main navigation logic
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.js  # Authentication state management
│   │   │
│   │   ├── services/
│   │   │   └── api.js          # API calls (Axios)
│   │   │
│   │   └── screens/
│   │       ├── LoginScreen.js  # Login with test credentials
│   │       │
│   │       ├── admin/          # Admin Screens
│   │       │   ├── AdminDashboard.js      # Stats dashboard
│   │       │   ├── ManageGroups.js        # View groups
│   │       │   ├── AddGroup.js            # Create group
│   │       │   ├── ManageUsers.js         # View users
│   │       │   ├── AddUser.js             # Create user
│   │       │   └── Reports.js             # Analytics & charts
│   │       │
│   │       ├── reviewer/       # Reviewer Screens
│   │       │   ├── ReviewerDashboard.js   # Assigned groups
│   │       │   ├── GroupDetails.js        # Group info & reviews
│   │       │   └── MarkEntry.js           # Mark entry form
│   │       │
│   │       ├── student/        # Student Screens
│   │       │   ├── StudentDashboard.js    # View all marks
│   │       │   └── ViewMarks.js           # Detailed marks view
│   │       │
│   │       └── supervisor/     # Supervisor Screens
│   │           └── SupervisorDashboard.js # Supervised groups
│   │
│   ├── App.js                  # Root component
│   ├── index.js                # Entry point
│   ├── package.json
│   ├── babel.config.js
│   ├── react-native.config.js
│   ├── app.json
│   ├── .gitignore
│   └── start.ps1               # Startup script
│
├── README.md                   # Full documentation
├── QUICKSTART.md              # Quick setup guide
├── STRUCTURE.md               # This file
└── START.ps1                  # Master startup script

```

## 🗂️ Key Files Explained

### Backend

**server.js**

- Express server configuration
- Middleware setup (CORS, JSON parsing)
- Route mounting
- MongoDB connection

**models/**

- Mongoose schemas defining data structure
- Password hashing (User model)
- Auto-calculation (Mark model)
- Relationships between collections

**routes/**

- RESTful API endpoints
- Protected routes with JWT middleware
- Role-based access control
- CRUD operations

**middleware/auth.js**

- JWT token verification
- Role-based authorization
- Request protection

**seedData.js**

- Creates 2 groups with 6 students
- 1 admin, 2 reviewers, 2 supervisors
- Sample marks for Review I

### Mobile App

**App.js**

- Root component wrapper
- Navigation container
- Auth provider
- Paper UI provider

**navigation/AppNavigator.js**

- Stack & tab navigation
- Role-based routing
- Screen configurations

**context/AuthContext.js**

- Global authentication state
- Login/logout functions
- Token management
- User persistence

**services/api.js**

- Axios instance with interceptors
- All API endpoint functions
- Automatic token injection
- Error handling

**screens/**

- **LoginScreen**: Entry point with test credential buttons
- **Admin screens**: Full CRUD, reports, analytics
- **Reviewer screens**: Mark entry with validation
- **Student screens**: View marks and comments
- **Supervisor screens**: Monitor and approve reviews

## 📊 Data Flow

### Authentication Flow

```
User -> LoginScreen -> api.login()
  -> Backend /api/auth/login
  -> JWT Token generated
  -> Token stored in AsyncStorage
  -> User navigated to role-based dashboard
```

### Mark Entry Flow

```
Reviewer -> Select Group -> Create Review
  -> Enter Marks Form
  -> Auto-calculate total
  -> Submit to /api/reviewer/reviews/:id/marks
  -> Save to MongoDB
  -> Create audit log
```

### Student View Flow

```
Student -> Login
  -> Fetch /api/student/my-marks
  -> Display marks grouped by review
  -> Show breakdown by criteria
  -> Display comments
```

## 🎯 Component Hierarchy

```
App
└── NavigationContainer
    └── AuthProvider
        └── AppNavigator
            ├── (Not Logged In)
            │   └── LoginScreen
            │
            ├── (Admin Role)
            │   └── AdminTabs
            │       ├── Dashboard
            │       ├── ManageGroups -> AddGroup
            │       ├── ManageUsers -> AddUser
            │       └── Reports
            │
            ├── (Reviewer Role)
            │   └── ReviewerTabs
            │       └── MyGroups
            │           └── GroupDetails
            │               └── MarkEntry
            │
            ├── (Student Role)
            │   └── StudentTabs
            │       └── MyMarks
            │           └── ViewMarks
            │
            └── (Supervisor Role)
                └── SupervisorTabs
                    └── MyGroups (similar to reviewer)
```

## 🔄 State Management

### Global State (AuthContext)

- user: Current logged-in user object
- token: JWT authentication token
- login(): Function to authenticate user
- logout(): Function to clear session

### Local State (Component-level)

- Form inputs (marks, comments, etc.)
- Loading states
- Error states
- List data (groups, users, marks)

## 🌐 API Architecture

### Base URL

```
http://[YOUR_IP]:5000/api
```

### Route Structure

```
/api
├── /auth
│   ├── POST /login
│   └── POST /register
│
├── /admin (Protected: admin only)
│   ├── GET /dashboard
│   ├── GET /groups
│   ├── POST /groups
│   ├── GET /users?role=reviewer
│   ├── POST /users
│   └── GET /reports
│
├── /reviewer (Protected: reviewer/supervisor)
│   ├── GET /groups
│   ├── GET /groups/:id/reviews
│   ├── POST /groups/:id/reviews
│   ├── POST /reviews/:id/marks
│   └── PUT /marks/:id
│
├── /student (Protected: student only)
│   ├── GET /my-group
│   └── GET /my-marks
│
└── /supervisor (Protected: supervisor only)
    ├── GET /my-groups
    └── PUT /reviews/:id/approve
```

## 🎨 UI Component Structure

### Shared Components

- Card (from React Native Paper)
- Button (from React Native Paper)
- TextInput (from React Native Paper)
- Chip (from React Native Paper)

### Custom Layouts

- Dashboard stats grid (2x2)
- List with cards
- Form layouts with validation
- Tab navigation

## 🔒 Security Layers

1. **Authentication**: JWT tokens
2. **Authorization**: Role-based middleware
3. **Password**: bcrypt hashing
4. **API Protection**: All routes protected except login
5. **Audit Trail**: Every action logged
6. **Input Validation**: Frontend & backend validation

## 📱 Screen Flows

### Admin Workflow

```
Login -> Dashboard -> [Groups | Users | Reports]
  -> Add Group -> Form -> Submit -> Refresh List
  -> Add User -> Form -> Submit -> Refresh List
```

### Reviewer Workflow

```
Login -> My Groups -> Select Group -> Group Details
  -> Create Review -> Enter Marks
    -> Select Student -> Fill Marks (auto-total)
    -> Add Comments -> Submit
```

### Student Workflow

```
Login -> My Dashboard
  -> View Group Info
  -> View All Marks (Review I, II, III)
    -> See breakdown by reviewer
    -> Read comments
```

## 🗄️ Database Collections

### users

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum),
  regNo: String (students only),
  signatureImage: String (optional)
}
```

### studentgroups

```javascript
{
  _id: ObjectId,
  groupId: String (unique),
  title: String,
  supervisor: ObjectId (ref: User),
  reviewers: [ObjectId] (ref: User),
  students: [{
    regNo: String,
    name: String,
    userId: ObjectId (ref: User)
  }]
}
```

### reviews

```javascript
{
  _id: ObjectId,
  group: ObjectId (ref: StudentGroup),
  reviewNo: Number (1, 2, 3),
  status: String (enum),
  date: Date
}
```

### marks

```javascript
{
  _id: ObjectId,
  review: ObjectId (ref: Review),
  reviewer: ObjectId (ref: User),
  student: {regNo, name},
  marks: {
    systemStudy: Number (0-20),
    datasetSelection: Number (0-20),
    moduleImplementation: Number (0-30),
    presentationSkill: Number (0-20),
    qa: Number (0-10)
  },
  total: Number (auto-calculated),
  comments: String
}
```

### auditlogs

```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User),
  action: String,
  entity: String,
  entityId: ObjectId,
  changes: Mixed,
  timestamp: Date
}
```

---

This structure ensures scalability, maintainability, and clear separation of concerns!
