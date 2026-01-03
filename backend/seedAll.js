const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const StudentGroup = require('./models/StudentGroup');
const Review = require('./models/Review');
const Mark = require('./models/Mark');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('🔄 Clearing existing data...');
    await User.deleteMany();
    await StudentGroup.deleteMany();
    await Review.deleteMany();
    await Mark.deleteMany();

    console.log('👤 Creating users...');

    // Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@kongu.edu',
      password: 'admin123',
      role: 'admin'
    });

    // Reviewers = Panel Numbers
    const panelReviewers = {};
    for (let i = 1; i <= 12; i++) {
      panelReviewers[`panel${i}`] = await User.create({
        name: `Panel ${i} Reviewer`,
        email: `panel${i}@kongu.edu`,
        password: 'reviewer123',
        role: 'reviewer'
      });
    }

    // Supervisors
    const supervisorsData = [
      "Dr.S.Malliga",
      "Mr.T.Kumaravel",
      "Ms.M.Kannukkiniyal",
      "Ms.P.Jeevitha",
      "Dr.C.S.Kanimozhi Selvi",
      "Ms.S.Mohana Saranya",
      "Ms.S.Ramana",
      "Ms.S.Mohanapriya",
      "Mr.K.Devendran",
      "Mr.M.Muthuraja",
      "Ms.K.T.Mohanapriya",
      "Dr.N.Shanthi",
      "Mr.B.Bizu",
      "Ms.P.Santhiya",
      "Dr.R.Thamilselvan",
      "Ms.C.Sagana",
      "Mr.V.Manimaran",
      "Ms.P.Yuvarani",
      "Ms.T.Vanaja",
      "Ms.A.Kiruthika",
      "Ms.T.E.Ramya",
      "Ms.P.Kalaivani",
      "Ms.T.Sathya",
      "Dr.K.Sangeetha",
      "Dr.K.Dinesh",
      "Ms.C.Roopa",
      "Dr.S.Shanthi",
      "Ms.S.Kavitha",
      "Ms.K.Suvalakshmi",
      "Dr.PCD.Kalaivaani",
      "Dr.P.S.Nandhini",
      "Ms.S.Kalpana",
      "Mr.K.Sureshkumar",
      "Dr.M.Geetha",
      "Dr.N.Sasipriya",
      "Dr.E.Gothai",
      "Mr.N.P.Saravanan",
      "Ms.K.Venu",
      "Mr.T.Arunkumar",
      "Ms.S.Ramya",
      "Ms.J.Gowthami",
      "Ms.S.Gayathri",
      "Mr.N.Aravindhraj",
      "Mr.K.Sudhakar",
      "Dr.K.Rajesh",
      "Ms.S.Selvya",
      "Dr.M.Selvamani",
      "Ms.P.Parameshwari",
      "Dr.S.Rajeshwari",
      "Mr.R.Manikandan",
      "Ms.M.Vijayalakshmi",
      "Dr.V.Padmapriya"
    ];

    const supervisors = {};
    for (let sup of supervisorsData) {
      // Remove title prefix (Dr./Mr./Ms.) and get the rest of the name
      const nameWithoutTitle = sup.replace(/^(Dr\.|Mr\.|Ms\.)\s*/, '');
      // Remove dots and spaces, convert to lowercase
      const emailName = nameWithoutTitle.replace(/\./g, '').replace(/\s+/g, '').toLowerCase();
      
      const user = await User.create({
        name: sup,
        email: `${emailName}.cse@kongu.edu`,
        password: 'supervisor123',
        role: 'supervisor'
      });
      supervisors[sup] = user;
    }

    console.log('👥 Creating student groups...');

   const studentGroupsData = [
  // Panel 1 Teams - Cross-reviewing structure
  // Each team gets reviewed by: their supervisor + 2 other supervisors from the same panel
  {
    groupId: '22A01',
    panelNumber: 1,
    title: 'AI-Based Healthcare System',
    supervisor: supervisors["Dr.S.Malliga"]._id,
    reviewers: [
      supervisors["Mr.T.Kumaravel"]._id,      // Reviewer 1
      supervisors["Ms.M.Kannukkiniyal"]._id,  // Reviewer 2
      supervisors["Dr.S.Malliga"]._id          // Supervisor (also reviews)
    ],
    students: [
      { regNo: '22CSR021', name: 'Aruna A' },
      { regNo: '22CSR014', name: 'Amudhavan M' },
      { regNo: '22CSR017', name: 'Anbarasan T' }
    ]
  },
  {
    groupId: '22A02',
    panelNumber: 1,
    title: 'Smart Agriculture Monitoring',
    supervisor: supervisors["Dr.S.Malliga"]._id,
    reviewers: [
      supervisors["Ms.P.Jeevitha"]._id,        // Reviewer 1
      supervisors["Mr.T.Kumaravel"]._id,       // Reviewer 2
      supervisors["Dr.S.Malliga"]._id          // Supervisor
    ],
    students: [
      { regNo: '22CSR039', name: 'Deepiga P' },
      { regNo: '22CSR016', name: 'Anantha Kumar S' },
      { regNo: '22CSR047', name: 'Dharshini S' }
    ]
  },
  {
    groupId: '22A03',
    panelNumber: 1,
    title: 'Blockchain Supply Chain',
    supervisor: supervisors["Mr.T.Kumaravel"]._id,
    reviewers: [
      supervisors["Dr.S.Malliga"]._id,         // Reviewer 1
      supervisors["Ms.P.Jeevitha"]._id,        // Reviewer 2
      supervisors["Mr.T.Kumaravel"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR088', name: 'Kanmanipriya S' },
      { regNo: '22CSR110', name: 'Madhuvanthi M' },
      { regNo: '22CSR113', name: 'Malaravan R' }
    ]
  },
  {
    groupId: '22A04',
    panelNumber: 1,
    title: 'IoT Home Automation',
    supervisor: supervisors["Mr.T.Kumaravel"]._id,
    reviewers: [
      supervisors["Ms.M.Kannukkiniyal"]._id,   // Reviewer 1
      supervisors["Dr.S.Malliga"]._id,         // Reviewer 2
      supervisors["Mr.T.Kumaravel"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR046', name: 'Dharshini M K' },
      { regNo: '22CSR036', name: 'Darun Adithiya V S' },
      { regNo: '22CSR052', name: 'Divya K' }
    ]
  },
  {
    groupId: '22A05',
    panelNumber: 1,
    title: 'Machine Learning Stock Prediction',
    supervisor: supervisors["Ms.M.Kannukkiniyal"]._id,
    reviewers: [
      supervisors["Mr.T.Kumaravel"]._id,       // Reviewer 1
      supervisors["Ms.P.Jeevitha"]._id,        // Reviewer 2
      supervisors["Ms.M.Kannukkiniyal"]._id    // Supervisor
    ],
    students: [
      { regNo: '22CSR124', name: 'Mugesh V' },
      { regNo: '22CSR126', name: 'Nandhitha P' },
      { regNo: '22CSR160', name: 'Raswanth Sabarish J M' }
    ]
  },
  {
    groupId: '22A06',
    panelNumber: 1,
    title: 'Cybersecurity Threat Detection',
    supervisor: supervisors["Ms.M.Kannukkiniyal"]._id,
    reviewers: [
      supervisors["Ms.P.Jeevitha"]._id,        // Reviewer 1
      supervisors["Dr.S.Malliga"]._id,         // Reviewer 2
      supervisors["Ms.M.Kannukkiniyal"]._id    // Supervisor
    ],
    students: [
      { regNo: '22CSR143', name: 'Pavithra B' },
      { regNo: '22CSR144', name: 'Pavithra R S' },
      { regNo: '22CSR174', name: 'Sandhiya G' }
    ]
  },
  {
    groupId: '22A07',
    panelNumber: 1,
    title: 'Face Recognition System',
    supervisor: supervisors["Ms.P.Jeevitha"]._id,
    reviewers: [
      supervisors["Ms.M.Kannukkiniyal"]._id,   // Reviewer 1
      supervisors["Mr.T.Kumaravel"]._id,       // Reviewer 2
      supervisors["Ms.P.Jeevitha"]._id         // Supervisor
    ],
    students: [
      { regNo: '22CSR243', name: 'Vishnupriya R' },
      { regNo: '22CSR224', name: 'Thesegha P S' },
      { regNo: '22CSR196', name: 'Sindhu K' }
    ]
  },

  // Panel 2 Teams
  {
    groupId: '22A08',
    panelNumber: 2,
    title: 'E-Learning Platform',
    supervisor: supervisors["Dr.C.S.Kanimozhi Selvi"]._id,
    reviewers: [
      supervisors["Ms.S.Mohana Saranya"]._id,  // Reviewer 1
      supervisors["Ms.S.Ramana"]._id,          // Reviewer 2
      supervisors["Dr.C.S.Kanimozhi Selvi"]._id // Supervisor
    ],
    students: [
      { regNo: '22CSR073', name: 'Inigashree N S' },
      { regNo: '22CSR121', name: 'Moneissh A G' },
      { regNo: '22CSL253', name: 'Kavinraj J' }
    ]
  },
  {
    groupId: '22A09',
    panelNumber: 2,
    title: 'Smart Traffic Management',
    supervisor: supervisors["Dr.C.S.Kanimozhi Selvi"]._id,
    reviewers: [
      supervisors["Ms.S.Ramana"]._id,          // Reviewer 1
      supervisors["Ms.S.Mohanapriya"]._id,     // Reviewer 2
      supervisors["Dr.C.S.Kanimozhi Selvi"]._id // Supervisor
    ],
    students: [
      { regNo: '22CSR118', name: 'Maveen G' },
      { regNo: '22CSR085', name: 'Kalaiselvi R' },
      { regNo: '22CSL254', name: 'Kirthik V' }
    ]
  },
  {
    groupId: '22A10',
    panelNumber: 2,
    title: 'Cloud Storage Security',
    supervisor: supervisors["Ms.S.Mohana Saranya"]._id,
    reviewers: [
      supervisors["Dr.C.S.Kanimozhi Selvi"]._id, // Reviewer 1
      supervisors["Ms.S.Mohanapriya"]._id,        // Reviewer 2
      supervisors["Ms.S.Mohana Saranya"]._id      // Supervisor
    ],
    students: [
      { regNo: '22CSR151', name: 'Prasandh Rraju M R' },
      { regNo: '22CSR153', name: 'Pravin S' },
      { regNo: '22CSR139', name: 'Nivethika S' }
    ]
  },
  {
    groupId: '22A11',
    panelNumber: 2,
    title: 'Mobile App Development',
    supervisor: supervisors["Ms.S.Mohana Saranya"]._id,
    reviewers: [
      supervisors["Ms.S.Ramana"]._id,          // Reviewer 1
      supervisors["Dr.C.S.Kanimozhi Selvi"]._id, // Reviewer 2
      supervisors["Ms.S.Mohana Saranya"]._id   // Supervisor
    ],
    students: [
      { regNo: '22CSR172', name: 'Sanchay M' },
      { regNo: '22CSR177', name: 'Santhosh P' }
    ]
  },
  {
    groupId: '22A12',
    panelNumber: 2,
    title: 'Virtual Reality Gaming',
    supervisor: supervisors["Ms.S.Ramana"]._id,
    reviewers: [
      supervisors["Ms.S.Mohana Saranya"]._id,  // Reviewer 1
      supervisors["Ms.S.Mohanapriya"]._id,     // Reviewer 2
      supervisors["Ms.S.Ramana"]._id           // Supervisor
    ],
    students: [
      { regNo: '22CSR116', name: 'Manojkumar B' },
      { regNo: '22CSR093', name: 'Kavin Kumar B' },
      { regNo: '22CSR066', name: 'Harish E' }
    ]
  },
  {
    groupId: '22A13',
    panelNumber: 2,
    title: 'Natural Language Processing',
    supervisor: supervisors["Ms.S.Ramana"]._id,
    reviewers: [
      supervisors["Ms.S.Mohanapriya"]._id,     // Reviewer 1
      supervisors["Dr.C.S.Kanimozhi Selvi"]._id, // Reviewer 2
      supervisors["Ms.S.Ramana"]._id           // Supervisor
    ],
    students: [
      { regNo: '22CSR148', name: 'Pranavdeep A M' },
      { regNo: '22CSR158', name: 'Rahul Siddharth D H' },
      { regNo: '22CSR179', name: 'Saran Avinash B' }
    ]
  },
  {
    groupId: '22A14',
    panelNumber: 2,
    title: 'Data Analytics Dashboard',
    supervisor: supervisors["Ms.S.Mohanapriya"]._id,
    reviewers: [
      supervisors["Ms.S.Ramana"]._id,          // Reviewer 1
      supervisors["Ms.S.Mohana Saranya"]._id,  // Reviewer 2
      supervisors["Ms.S.Mohanapriya"]._id      // Supervisor
    ],
    students: [
      { regNo: '22CSR096', name: 'Keerthana S' },
      { regNo: '22CSR115', name: 'Malini R' },
      { regNo: '22CSR122', name: 'Mounisa V' }
    ]
  },

  // Panel 3 Teams
  {
    groupId: '22A15',
    panelNumber: 3,
    title: 'Chatbot Development',
    supervisor: supervisors["Mr.K.Devendran"]._id,
    reviewers: [
      supervisors["Mr.M.Muthuraja"]._id,       // Reviewer 1
      supervisors["Ms.K.T.Mohanapriya"]._id,   // Reviewer 2
      supervisors["Mr.K.Devendran"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR002', name: 'Aarumugan S' },
      { regNo: '22CSL249', name: 'Dharani Dharan P' }
    ]
  },
  {
    groupId: '22A16',
    panelNumber: 3,
    title: 'Online Voting System',
    supervisor: supervisors["Mr.K.Devendran"]._id,
    reviewers: [
      supervisors["Ms.K.T.Mohanapriya"]._id,   // Reviewer 1
      supervisors["Mr.K.Sudhakar"]._id,        // Reviewer 2
      supervisors["Mr.K.Devendran"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR027', name: 'Ashwanth K N' },
      { regNo: '22CSR044', name: 'Dhamayandhi R' },
      { regNo: '22CSR026', name: 'Ashwathi S L' }
    ]
  },
  {
    groupId: '22A17',
    panelNumber: 3,
    title: 'Expense Tracker App',
    supervisor: supervisors["Mr.M.Muthuraja"]._id,
    reviewers: [
      supervisors["Mr.K.Devendran"]._id,       // Reviewer 1
      supervisors["Mr.K.Sudhakar"]._id,        // Reviewer 2
      supervisors["Mr.M.Muthuraja"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR072', name: 'Indhuja T' },
      { regNo: '22CSR111', name: 'Madhuvarshini M' },
      { regNo: '22CSL251', name: 'Hariharan J' }
    ]
  },
  {
    groupId: '22A18',
    panelNumber: 3,
    title: 'Weather Forecasting System',
    supervisor: supervisors["Mr.M.Muthuraja"]._id,
    reviewers: [
      supervisors["Ms.K.T.Mohanapriya"]._id,   // Reviewer 1
      supervisors["Mr.K.Devendran"]._id,       // Reviewer 2
      supervisors["Mr.M.Muthuraja"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR089', name: 'Karthyayeni P' },
      { regNo: '22CSR069', name: 'Hemaarthi G' },
      { regNo: '22CSR091', name: 'Karuppuchamy Aishwarya' }
    ]
  },
  {
    groupId: '22A19',
    panelNumber: 3,
    title: 'Social Media Analytics',
    supervisor: supervisors["Ms.K.T.Mohanapriya"]._id,
    reviewers: [
      supervisors["Mr.M.Muthuraja"]._id,       // Reviewer 1
      supervisors["Mr.K.Sudhakar"]._id,        // Reviewer 2
      supervisors["Ms.K.T.Mohanapriya"]._id    // Supervisor
    ],
    students: [
      { regNo: '22CSR200', name: 'Sivasri R' },
      { regNo: '22CSR239', name: 'Vijith S B' },
      { regNo: '22CSL265', name: 'Sri Suriya S' }
    ]
  },
  {
    groupId: '22A20',
    panelNumber: 3,
    title: 'Online Quiz Platform',
    supervisor: supervisors["Ms.K.T.Mohanapriya"]._id,
    reviewers: [
      supervisors["Mr.K.Sudhakar"]._id,        // Reviewer 1
      supervisors["Mr.K.Devendran"]._id,       // Reviewer 2
      supervisors["Ms.K.T.Mohanapriya"]._id    // Supervisor
    ],
    students: [
      { regNo: '22CSR042', name: 'Devasri A' },
      { regNo: '22CSR031', name: 'Bharath P' },
      { regNo: '22CSL245', name: 'Anirudh Sriram K S' }
    ]
  },
  {
    groupId: '22A21',
    panelNumber: 3,
    title: 'Fitness Tracking App',
    supervisor: supervisors["Mr.K.Sudhakar"]._id,
    reviewers: [
      supervisors["Ms.K.T.Mohanapriya"]._id,   // Reviewer 1
      supervisors["Mr.M.Muthuraja"]._id,       // Reviewer 2
      supervisors["Mr.K.Sudhakar"]._id         // Supervisor
    ],
    students: [
      { regNo: '22CSR098', name: 'Kesava Prabha L' },
      { regNo: '22CSR106', name: 'Lakshana V' },
      { regNo: '22CSR092', name: 'Kaviarasu R P' }
    ]
  },

  // Panel 4 Teams
  {
    groupId: '22A22',
    panelNumber: 4,
    title: 'Image Recognition System',
    supervisor: supervisors["Dr.N.Shanthi"]._id,
    reviewers: [
      supervisors["Mr.B.Bizu"]._id,           // Reviewer 1
      supervisors["Ms.P.Santhiya"]._id,       // Reviewer 2
      supervisors["Dr.N.Shanthi"]._id         // Supervisor
    ],
    students: [
      { regNo: '22CSR071', name: 'Ikjas Rasool P' },
      { regNo: '22CSR087', name: 'Kamaleshwaran A' },
      { regNo: '22CSR104', name: 'Krishnan P' }
    ]
  },
  {
    groupId: '22A23',
    panelNumber: 4,
    title: 'E-Commerce Platform',
    supervisor: supervisors["Dr.N.Shanthi"]._id,
    reviewers: [
      supervisors["Ms.P.Santhiya"]._id,       // Reviewer 1
      supervisors["Mr.B.Bizu"]._id,           // Reviewer 2
      supervisors["Dr.N.Shanthi"]._id         // Supervisor
    ],
    students: [
      { regNo: '22CSR075', name: 'Jahaganapathi S' },
      { regNo: '22CSR084', name: 'Kajol Sushmitha K' },
      { regNo: '22CSR086', name: 'Kamal Kishore V' }
    ]
  },
  {
    groupId: '22B24',
    panelNumber: 4,
    title: 'Music Streaming App',
    supervisor: supervisors["Dr.N.Shanthi"]._id,
    reviewers: [
      supervisors["Mr.B.Bizu"]._id,           // Reviewer 1
      supervisors["Ms.P.Santhiya"]._id,       // Reviewer 2
      supervisors["Dr.N.Shanthi"]._id         // Supervisor
    ],
    students: [
      { regNo: '22CSR003', name: 'Abhinaya P S' },
      { regNo: '22CSR056', name: 'Gokul S' },
      { regNo: '22CSR048', name: 'Dhinesh Kumaran S' }
    ]
  },
  {
    groupId: '22B25',
    panelNumber: 4,
    title: 'Hospital Management System',
    supervisor: supervisors["Mr.B.Bizu"]._id,
    reviewers: [
      supervisors["Dr.N.Shanthi"]._id,        // Reviewer 1
      supervisors["Ms.P.Santhiya"]._id,       // Reviewer 2
      supervisors["Mr.B.Bizu"]._id            // Supervisor
    ],
    students: [
      { regNo: '22CSR008', name: 'Ahalya R' },
      { regNo: '22CSR029', name: 'Bairavi P L' },
      { regNo: '22CSR055', name: 'Gobika S' }
    ]
  },
  {
    groupId: '22B26',
    panelNumber: 4,
    title: 'Food Delivery App',
    supervisor: supervisors["Mr.B.Bizu"]._id,
    reviewers: [
      supervisors["Ms.P.Santhiya"]._id,       // Reviewer 1
      supervisors["Dr.N.Shanthi"]._id,        // Reviewer 2
      supervisors["Mr.B.Bizu"]._id            // Supervisor
    ],
    students: [
      { regNo: '22CSR061', name: 'Guruprasaath S' },
      { regNo: '22CSR053', name: 'Elankumaran R' },
      { regNo: '22CSR028', name: 'Aswinprabu S' }
    ]
  },
  {
    groupId: '22B27',
    panelNumber: 4,
    title: 'Hotel Booking System',
    supervisor: supervisors["Ms.P.Santhiya"]._id,
    reviewers: [
      supervisors["Mr.B.Bizu"]._id,           // Reviewer 1
      supervisors["Dr.N.Shanthi"]._id,        // Reviewer 2
      supervisors["Ms.P.Santhiya"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR037', name: 'Debehaa J' },
      { regNo: '22CSR018', name: 'Archna V' },
      { regNo: '22CSR015', name: 'Anand S' }
    ]
  },
  {
    groupId: '22B28',
    panelNumber: 4,
    title: 'Library Management System',
    supervisor: supervisors["Ms.P.Santhiya"]._id,
    reviewers: [
      supervisors["Dr.N.Shanthi"]._id,        // Reviewer 1
      supervisors["Mr.B.Bizu"]._id,           // Reviewer 2
      supervisors["Ms.P.Santhiya"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR013', name: 'Akshitha A V' },
      { regNo: '22CSR032', name: 'Chandran T' },
      { regNo: '22CSR019', name: 'Arul Murugan M' }
    ]
  },

  // Panel 5 Teams
  {
    groupId: '22B29',
    panelNumber: 5,
    title: 'Network Security System',
    supervisor: supervisors["Dr.R.Thamilselvan"]._id,
    reviewers: [
      supervisors["Ms.C.Sagana"]._id,          // Reviewer 1
      supervisors["Mr.V.Manimaran"]._id,       // Reviewer 2
      supervisors["Dr.R.Thamilselvan"]._id     // Supervisor
    ],
    students: [
      { regNo: '22CSR184', name: 'Shafeer Ahamed M' },
      { regNo: '22CSR193', name: 'Sibiraj M' },
      { regNo: '22CSR201', name: 'Sooryapandian S P' }
    ]
  },
  {
    groupId: '22B30',
    panelNumber: 5,
    title: 'Real-time Chat Application',
    supervisor: supervisors["Dr.R.Thamilselvan"]._id,
    reviewers: [
      supervisors["Mr.V.Manimaran"]._id,       // Reviewer 1
      supervisors["Ms.P.Yuvarani"]._id,        // Reviewer 2
      supervisors["Dr.R.Thamilselvan"]._id     // Supervisor
    ],
    students: [
      { regNo: '22CSR226', name: 'Thrisha S' },
      { regNo: '22CSR208', name: 'Sudharshana B' },
      { regNo: '22CSR204', name: 'Sri Manoj R' }
    ]
  },
  {
    groupId: '22B31',
    panelNumber: 5,
    title: 'Video Conferencing App',
    supervisor: supervisors["Ms.C.Sagana"]._id,
    reviewers: [
      supervisors["Dr.R.Thamilselvan"]._id,    // Reviewer 1
      supervisors["Ms.P.Yuvarani"]._id,        // Reviewer 2
      supervisors["Ms.C.Sagana"]._id           // Supervisor
    ],
    students: [
      { regNo: '22CSR007', name: 'Adithyan M' },
      { regNo: '22CSR009', name: 'Ajay M' },
      { regNo: '22CSR034', name: 'Chinnathambi C' }
    ]
  },
  {
    groupId: '22B32',
    panelNumber: 5,
    title: 'Document Management System',
    supervisor: supervisors["Ms.C.Sagana"]._id,
    reviewers: [
      supervisors["Mr.V.Manimaran"]._id,       // Reviewer 1
      supervisors["Dr.R.Thamilselvan"]._id,    // Reviewer 2
      supervisors["Ms.C.Sagana"]._id           // Supervisor
    ],
    students: [
      { regNo: '22CSR107', name: 'Lathika K' },
      { regNo: '22CSR065', name: 'Harini S' },
      { regNo: '22CSR102', name: 'Kokila Devi P' }
    ]
  },
  {
    groupId: '22B33',
    panelNumber: 5,
    title: 'Travel Planning App',
    supervisor: supervisors["Mr.V.Manimaran"]._id,
    reviewers: [
      supervisors["Ms.C.Sagana"]._id,          // Reviewer 1
      supervisors["Ms.P.Yuvarani"]._id,        // Reviewer 2
      supervisors["Mr.V.Manimaran"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR231', name: 'Varshini S' },
      { regNo: '22CSR229', name: 'Vanjula S' },
      { regNo: '22CSR192', name: 'Shyamsaran R' }
    ]
  },
  {
    groupId: '22B34',
    panelNumber: 5,
    title: 'Task Management Tool',
    supervisor: supervisors["Mr.V.Manimaran"]._id,
    reviewers: [
      supervisors["Ms.P.Yuvarani"]._id,        // Reviewer 1
      supervisors["Dr.R.Thamilselvan"]._id,    // Reviewer 2
      supervisors["Mr.V.Manimaran"]._id        // Supervisor
    ],
    students: [
      { regNo: '22CSR190', name: 'Shree Varshana R' },
      { regNo: '22CSR206', name: 'Subashini C' },
      { regNo: '22CSR234', name: 'Vignesh G' }
    ]
  },
  {
    groupId: '22B35',
    panelNumber: 5,
    title: 'Blood Bank Management',
    supervisor: supervisors["Ms.P.Yuvarani"]._id,
    reviewers: [
      supervisors["Mr.V.Manimaran"]._id,       // Reviewer 1
      supervisors["Ms.C.Sagana"]._id,          // Reviewer 2
      supervisors["Ms.P.Yuvarani"]._id         // Supervisor
    ],
    students: [
      { regNo: '22CSR020', name: 'Arun Karthik S' },
      { regNo: '22CSR045', name: 'Dhanush K' },
      { regNo: '22CSR059', name: 'Gowshik S' }
    ]
  },
  {
    groupId: '22B36',
    panelNumber: 5,
    title: 'Attendance Tracking System',
    supervisor: supervisors["Ms.P.Yuvarani"]._id,
    reviewers: [
      supervisors["Dr.R.Thamilselvan"]._id,    // Reviewer 1
      supervisors["Mr.V.Manimaran"]._id,       // Reviewer 2
      supervisors["Ms.P.Yuvarani"]._id         // Supervisor
    ],
    students: [
      { regNo: '22CSR068', name: 'Hariharan R' },
      { regNo: '22CSR099', name: 'Kiran Kumar K' },
      { regNo: '22CSR120', name: 'Maya V' }
    ]
  },

  // Panel 6 Teams
{
  groupId: '22B37',
  panelNumber: 6,
  title: 'Inventory Management App',
  supervisor: supervisors["Dr.K.Rajesh"]._id,
  reviewers: [
    supervisors["Ms.S.Selvya"]._id,          // Reviewer 1
    supervisors["Dr.K.Rajesh"]._id,          // Reviewer 2
    supervisors["Dr.K.Rajesh"]._id           // Supervisor
  ],
  students: [
    { regNo: '22CSR135', name: 'Nandhini R' },
    { regNo: '22CSR136', name: 'Navaneethan V' },
    { regNo: '22CSR137', name: 'Neelakandan S' }
  ]
},
{
  groupId: '22B38',
  panelNumber: 6,
  title: 'Job Portal Application',
  supervisor: supervisors["Dr.K.Rajesh"]._id,
  reviewers: [
    supervisors["Ms.S.Selvya"]._id,          // Reviewer 1
    supervisors["Dr.K.Rajesh"]._id,          // Reviewer 2
    supervisors["Dr.K.Rajesh"]._id           // Supervisor
  ],
  students: [
    { regNo: '22CSR138', name: 'Nithya K' },
    { regNo: '22CSR139', name: 'Nivetha P' },
    { regNo: '22CSR140', name: 'Nithin M' }
  ]
},
{
  groupId: '22B39',
  panelNumber: 6,
  title: 'Food Delivery System',
  supervisor: supervisors["Ms.S.Selvya"]._id,
  reviewers: [
    supervisors["Dr.K.Rajesh"]._id,          // Reviewer 1
    supervisors["Ms.S.Selvya"]._id,          // Reviewer 2
    supervisors["Ms.S.Selvya"]._id           // Supervisor
  ],
  students: [
    { regNo: '22CSR141', name: 'Pavithra S' },
    { regNo: '22CSR142', name: 'Praveen K' },
    { regNo: '22CSR143', name: 'Priya M' }
  ]
},
{
  groupId: '22B40',
  panelNumber: 6,
  title: 'Bus Booking Platform',
  supervisor: supervisors["Ms.S.Selvya"]._id,
  reviewers: [
    supervisors["Dr.K.Rajesh"]._id,          // Reviewer 1
    supervisors["Ms.S.Selvya"]._id,          // Reviewer 2
    supervisors["Ms.S.Selvya"]._id           // Supervisor
  ],
  students: [
    { regNo: '22CSR144', name: 'Rajesh K' },
    { regNo: '22CSR145', name: 'Ramesh P' },
    { regNo: '22CSR146', name: 'Ranjith S' }
  ]
},

// Panel 7 Teams
{
  groupId: '22B41',
  panelNumber: 7,
  title: 'Hotel Management System',
  supervisor: supervisors["Dr.M.Selvamani"]._id,
  reviewers: [
    supervisors["Dr.M.Selvamani"]._id,       // Reviewer 1
    supervisors["Dr.M.Selvamani"]._id,       // Reviewer 2
    supervisors["Dr.M.Selvamani"]._id        // Supervisor
  ],
  students: [
    { regNo: '22CSR147', name: 'Sakthivel R' },
    { regNo: '22CSR148', name: 'Sangeetha P' },
    { regNo: '22CSR149', name: 'Saravanan V' }
  ]
},
{
  groupId: '22B42',
  panelNumber: 7,
  title: 'Online Exam System',
  supervisor: supervisors["Dr.M.Selvamani"]._id,
  reviewers: [
    supervisors["Dr.M.Selvamani"]._id,       // Reviewer 1
    supervisors["Dr.M.Selvamani"]._id,       // Reviewer 2
    supervisors["Dr.M.Selvamani"]._id        // Supervisor
  ],
  students: [
    { regNo: '22CSR150', name: 'Sathish K' },
    { regNo: '22CSR151', name: 'Seetha P' },
    { regNo: '22CSR152', name: 'Shanthi M' }
  ]
},

// Panel 8 Teams
{
  groupId: '22B43',
  panelNumber: 8,
  title: 'Weather Monitoring App',
  supervisor: supervisors["Ms.P.Parameshwari"]._id,
  reviewers: [
    supervisors["Ms.P.Parameshwari"]._id,    // Reviewer 1
    supervisors["Ms.P.Parameshwari"]._id,    // Reviewer 2
    supervisors["Ms.P.Parameshwari"]._id     // Supervisor
  ],
  students: [
    { regNo: '22CSR153', name: 'Shiva Kumar S' },
    { regNo: '22CSR154', name: 'Shruthi R' },
    { regNo: '22CSR155', name: 'Sowmiya M' }
  ]
},
{
  groupId: '22B44',
  panelNumber: 8,
  title: 'News Aggregator App',
  supervisor: supervisors["Ms.P.Parameshwari"]._id,
  reviewers: [
    supervisors["Ms.P.Parameshwari"]._id,    // Reviewer 1
    supervisors["Ms.P.Parameshwari"]._id,    // Reviewer 2
    supervisors["Ms.P.Parameshwari"]._id     // Supervisor
  ],
  students: [
    { regNo: '22CSR156', name: 'Subashini M' },
    { regNo: '22CSR157', name: 'Sundar K' },
    { regNo: '22CSR158', name: 'Suresh V' }
  ]
},

// Panel 9 Teams
{
  groupId: '22C45',
  panelNumber: 9,
  title: 'Fitness Tracking App',
  supervisor: supervisors["Dr.S.Rajeshwari"]._id,
  reviewers: [
    supervisors["Dr.S.Rajeshwari"]._id,      // Reviewer 1
    supervisors["Dr.S.Rajeshwari"]._id,      // Reviewer 2
    supervisors["Dr.S.Rajeshwari"]._id       // Supervisor
  ],
  students: [
    { regNo: '22CSR159', name: 'Swathi P' },
    { regNo: '22CSR160', name: 'Tharun R' },
    { regNo: '22CSR161', name: 'Udhaya S' }
  ]
},
{
  groupId: '22C46',
  panelNumber: 9,
  title: 'Social Media Analytics',
  supervisor: supervisors["Dr.S.Rajeshwari"]._id,
  reviewers: [
    supervisors["Dr.S.Rajeshwari"]._id,      // Reviewer 1
    supervisors["Dr.S.Rajeshwari"]._id,      // Reviewer 2
    supervisors["Dr.S.Rajeshwari"]._id       // Supervisor
  ],
  students: [
    { regNo: '22CSR162', name: 'Vasanth K' },
    { regNo: '22CSR163', name: 'Varsha R' },
    { regNo: '22CSR164', name: 'Vignesh S' }
  ]
},

// Panel 10 Teams
{
  groupId: '22C47',
  panelNumber: 10,
  title: 'Expense Tracker App',
  supervisor: supervisors["Mr.R.Manikandan"]._id,
  reviewers: [
    supervisors["Mr.R.Manikandan"]._id,      // Reviewer 1
    supervisors["Mr.R.Manikandan"]._id,      // Reviewer 2
    supervisors["Mr.R.Manikandan"]._id       // Supervisor
  ],
  students: [
    { regNo: '22CSR165', name: 'Vishal S' },
    { regNo: '22CSR166', name: 'Yogesh K' },
    { regNo: '22CSR167', name: 'Yuvaraj M' }
  ]
},
{
  groupId: '22C48',
  panelNumber: 10,
  title: 'Recipe Sharing Platform',
  supervisor: supervisors["Mr.R.Manikandan"]._id,
  reviewers: [
    supervisors["Mr.R.Manikandan"]._id,      // Reviewer 1
    supervisors["Mr.R.Manikandan"]._id,      // Reviewer 2
    supervisors["Mr.R.Manikandan"]._id       // Supervisor
  ],
  students: [
    { regNo: '22CSR168', name: 'Zainab P' },
    { regNo: '22CSR169', name: 'Aadhavan K' },
    { regNo: '22CSR170', name: 'Aarav S' }
  ]
},

// Panel 11 Teams
{
  groupId: '22C49',
  panelNumber: 11,
  title: 'Parking Management System',
  supervisor: supervisors["Ms.M.Vijayalakshmi"]._id,
  reviewers: [
    supervisors["Ms.M.Vijayalakshmi"]._id,   // Reviewer 1
    supervisors["Ms.M.Vijayalakshmi"]._id,   // Reviewer 2
    supervisors["Ms.M.Vijayalakshmi"]._id    // Supervisor
  ],
  students: [
    { regNo: '22CSR171', name: 'Abinaya M' },
    { regNo: '22CSR172', name: 'Akhila P' },
    { regNo: '22CSR173', name: 'Aldrin S' }
  ]
},
{
  groupId: '22C50',
  panelNumber: 11,
  title: 'Online Auction Platform',
  supervisor: supervisors["Ms.M.Vijayalakshmi"]._id,
  reviewers: [
    supervisors["Ms.M.Vijayalakshmi"]._id,   // Reviewer 1
    supervisors["Ms.M.Vijayalakshmi"]._id,   // Reviewer 2
    supervisors["Ms.M.Vijayalakshmi"]._id    // Supervisor
  ],
  students: [
    { regNo: '22CSR174', name: 'Amritha S' },
    { regNo: '22CSR175', name: 'Anand Kumar R' },
    { regNo: '22CSR176', name: 'Anbarasu R' }
  ]
},

// Panel 12 Teams
{
  groupId: '22C51',
  panelNumber: 12,
  title: 'Language Learning App',
  supervisor: supervisors["Dr.V.Padmapriya"]._id,
  reviewers: [
    supervisors["Dr.V.Padmapriya"]._id,      // Reviewer 1
    supervisors["Dr.V.Padmapriya"]._id,      // Reviewer 2
    supervisors["Dr.V.Padmapriya"]._id       // Supervisor
  ],
  students: [
    { regNo: '22CSR177', name: 'Arun Kumar S' },
    { regNo: '22CSR178', name: 'Bhuvanesh R' },
    { regNo: '22CSR179', name: 'Divya V' }
  ]
},
{
  groupId: '22C52',
  panelNumber: 12,
  title: 'Smart Library System',
  supervisor: supervisors["Dr.V.Padmapriya"]._id,
  reviewers: [
    supervisors["Dr.V.Padmapriya"]._id,      // Reviewer 1
    supervisors["Dr.V.Padmapriya"]._id,      // Reviewer 2
    supervisors["Dr.V.Padmapriya"]._id       // Supervisor
  ],
  students: [
    { regNo: '22CSR180', name: 'Harini P' },
    { regNo: '22CSR181', name: 'Jeeva M' },
    { regNo: '22CSR182', name: 'Kavya S' }
  ]
}

];


    for (let groupData of studentGroupsData) {
      const studentsWithUserIds = [];
      for (let student of groupData.students) {
        const studentUser = await User.create({
          name: student.name,
          email: `${student.name.replace(/[^a-zA-Z]/g, '').toLowerCase()}@student.kongu.edu`,
          password: 'student123',
          role: 'student',
          regNo: student.regNo
        });
        studentsWithUserIds.push({ ...student, userId: studentUser._id });
      }

      await StudentGroup.create({
        groupId: groupData.groupId,
        title: `Team ${groupData.groupId}`,
        supervisor: groupData.supervisor,
        reviewers: groupData.reviewers,
        students: studentsWithUserIds
      });
    }

    console.log('✅ Database seeded successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();







