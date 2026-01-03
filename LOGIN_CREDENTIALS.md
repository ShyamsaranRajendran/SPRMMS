# Login Credentials & Marks Entry Guide

## 🔑 Login Credentials

### Admin Account

```
Email: admin@kongu.edu
Password: admin123
Role: Admin
```

### Supervisor/Reviewer Accounts (Sample)

All supervisors have the same password: `supervisor123`

**Panel 1 Supervisors:**

```
1. Dr.S.Malliga
   Email: drsmallliga@kongu.edu
   Password: supervisor123

2. Mr.T.Kumaravel
   Email: mrtkumaravel@kongu.edu
   Password: supervisor123

3. Ms.M.Kannukkiniyal
   Email: msm kannukkiniyal@kongu.edu
   Password: supervisor123

4. Ms.P.Jeevitha
   Email: mspjeevitha@kongu.edu
   Password: supervisor123
```

**Panel 5 Supervisors:**

```
1. Dr.R.Thamilselvan
   Email: drrthamilselvan@kongu.edu
   Password: supervisor123

2. Ms.C.Sagana
   Email: mscsagana@kongu.edu
   Password: supervisor123

3. Mr.V.Manimaran
   Email: mrvmanimaran@kongu.edu
   Password: supervisor123

4. Ms.P.Yuvarani
   Email: mspyuvarani@kongu.edu
   Password: supervisor123
```

---

## 📝 Complete Flow: From Login to Marks Entry

### STEP 1: Admin Creates Review

1. **Login as Admin:**

   - Email: `admin@kongu.edu`
   - Password: `admin123`

2. **Navigate to Create Review:**

   - Click "📝 Create Review" from Admin Dashboard

3. **Fill Review Details:**

   - Review Name: "Review I" / "Review II" / "Review III"
   - Review Number: 1, 2, or 3
   - Scheduled Date: Pick a date
   - Select Groups (e.g., GRP-1-A, GRP-1-B)

4. **Submit:**
   - System automatically assigns all 3 reviewers from the group
   - Review becomes visible to all assigned reviewers

---

### STEP 2: Supervisor/Reviewer Login

1. **Logout from Admin**

2. **Login as Reviewer:**

   ```
   Example: Dr.S.Malliga
   Email: drsmallliga@kongu.edu
   Password: supervisor123
   ```

3. **You'll see Reviewer Dashboard with 2 tabs:**
   - **My Reviews** (default) - Shows all reviews assigned to you
   - **My Groups** - Shows groups you supervise/review

---

### STEP 3: Access Marks Entry

**From "My Reviews" Tab (Recommended):**

1. **View Your Reviews:**

   - You'll see review cards showing:
     - Review Name (e.g., "Review I")
     - Group ID and Title
     - Progress (0/3 students marked)
     - Scheduled Date
     - All assigned reviewers

2. **Click on Any Review Card:**

   - Directly opens Mark Entry Screen
   - Shows first student automatically

3. **Enter Marks for Each Student:**

   - System Study: 0-20 marks
   - Dataset Selection: 0-20 marks
   - Module Implementation: 0-30 marks
   - Presentation Skill: 0-20 marks
   - Q&A: 0-10 marks
   - Comments: Required field

4. **Submit Marks:**
   - Automatically moves to next student
   - Progress updates (1/3, 2/3, 3/3)
   - Can edit previous marks by going back

---

### STEP 4: Alternative - Access via Groups

**From "My Groups" Tab:**

1. **Switch to "My Groups" Tab**

2. **Click on a Group Card**

   - Opens Group Details Screen

3. **View Reviews for that Group**

   - Shows all reviews created for this group

4. **Click "Enter Marks" on a Review**
   - Opens Mark Entry Screen

---

## 🎯 Mark Entry Component Features

### Fields:

- **System Study** (Max: 20)
- **Dataset Selection** (Max: 20)
- **Module Implementation** (Max: 30)
- **Presentation Skill** (Max: 20)
- **Q&A** (Max: 10)
- **Comments** (Required text field)

### Validation:

- ✅ Each field must be within range
- ✅ Comments cannot be empty
- ✅ Total auto-calculated (max 100)
- ✅ Only assigned reviewers can submit marks
- ✅ Can edit/update existing marks

### Navigation:

- **Previous/Next Student Buttons**
- **Auto-advances after submission**
- **Shows student name and reg number**
- **Displays current student X of Y**

---

## 🔄 Testing Complete Workflow

### Test Scenario 1: Single Reviewer

```bash
1. Login as Admin → Create Review for GRP-1-A
2. Logout
3. Login as Dr.S.Malliga (drsmallliga@kongu.edu)
4. Click "My Reviews" tab
5. Click on the review card
6. Enter marks for all 3 students
7. Check progress bar updates
```

### Test Scenario 2: Multiple Reviewers (Cross-Review)

```bash
1. Same GRP-1-A has 3 reviewers:
   - Dr.S.Malliga (Supervisor)
   - Mr.T.Kumaravel (Reviewer 1)
   - Ms.M.Kannukkiniyal (Reviewer 2)

2. Login as Mr.T.Kumaravel (mrtkumaravel@kongu.edu)
3. Click "My Reviews" - Same review appears
4. Enter marks (separate from Dr.S.Malliga's marks)
5. Each reviewer can give independent marks
```

### Test Scenario 3: Progress Tracking

```bash
1. Login as reviewer
2. Mark 1 student → Progress shows 1/3
3. Mark 2nd student → Progress shows 2/3
4. Mark 3rd student → Progress shows 3/3 (Complete)
5. Pull down to refresh → See updated progress
```

---

## 📊 What Happens Behind the Scenes

### When Admin Creates Review:

```javascript
1. Group fetched with all reviewers
2. Review created with assignedReviewers array
3. All 3 reviewers automatically assigned
4. Each reviewer sees it in their dashboard
```

### When Reviewer Enters Marks:

```javascript
1. System validates:
   - Reviewer is assigned to this review ✓
   - Student belongs to this group ✓
   - Marks are within range ✓

2. Marks saved with:
   - Review ID
   - Reviewer ID (who gave the marks)
   - Student details
   - Individual marks + total
   - Comments

3. Multiple reviewers can mark same student:
   - Each gets separate mark record
   - Identified by reviewer ID
```

---

## 🐛 Troubleshooting

### "No reviews assigned yet"

- **Cause:** Admin hasn't created any reviews, or group has no reviewers assigned
- **Fix:**
  1. Admin → Manage Groups → Assign Reviewers
  2. Admin → Create Review for those groups

### "Access denied to this review"

- **Cause:** You're not in the assignedReviewers array
- **Fix:** Check group's reviewer assignments in Manage Groups

### Can't see marks entry screen

- **Cause:** Review not clicked, or bundling error
- **Fix:**
  1. Restart Expo: `npx expo start --clear`
  2. Check console for errors

---

## 📱 Quick Start Commands

### Start Backend:

```bash
cd backend
node server.js
```

### Start Frontend:

```bash
cd SPRMMSMobileExpo
npx expo start
```

### Reseed Database (if needed):

```bash
cd backend
node seedAll.js
```

---

## ✨ Key Features Summary

✅ **Auto-Assignment** - Reviewers auto-assigned when review created  
✅ **Progress Tracking** - Real-time X/Y students marked  
✅ **Multiple Reviewers** - 3 reviewers can mark same group independently  
✅ **Access Control** - Only assigned reviewers see the review  
✅ **Edit Marks** - Can update previously submitted marks  
✅ **Validation** - Prevents invalid data entry  
✅ **Audit Trail** - All marks submissions logged

---

**🎉 You're all set! The marks entry system is fully functional and ready to use!**
