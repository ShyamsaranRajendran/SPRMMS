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

    // Supervisors organized by panel
    // We'll have 8 panels with 6-7 supervisors each
    const supervisorsData = [
      // Panel 1 Supervisors (7 supervisors)
      "Dr.S.Malliga",
      "Mr.T.Kumaravel",
      "Ms.M.Kannukkiniyal",
      "Ms.P.Jeevitha",
      "Dr.C.S.Kanimozhi Selvi",
      "Ms.S.Mohana Saranya",
      "Ms.S.Ramana",
      
      // Panel 2 Supervisors (7 supervisors)
      "Ms.S.Mohanapriya",
      "Mr.K.Devendran",
      "Mr.M.Muthuraja",
      "Ms.K.T.Mohanapriya",
      "Dr.N.Shanthi",
      "Mr.B.Bizu",
      "Ms.P.Santhiya",
      
      // Panel 3 Supervisors (7 supervisors)
      "Dr.R.Thamilselvan",
      "Ms.C.Sagana",
      "Mr.V.Manimaran",
      "Ms.P.Yuvarani",
      "Ms.T.Vanaja",
      "Ms.A.Kiruthika",
      "Ms.T.E.Ramya",
      
      // Panel 4 Supervisors (6 supervisors)
      "Ms.P.Kalaivani",
      "Ms.T.Sathya",
      "Dr.K.Sangeetha",
      "Dr.K.Dinesh",
      "Ms.C.Roopa",
      "Dr.S.Shanthi",
      
      // Panel 5 Supervisors (7 supervisors)
      "Ms.S.Kavitha",
      "Ms.K.Suvalakshmi",
      "Dr.PCD.Kalaivaani",
      "Dr.P.S.Nandhini",
      "Ms.S.Kalpana",
      "Mr.K.Sureshkumar",
      "Dr.M.Geetha",
      
      // Panel 6 Supervisors (6 supervisors)
      "Dr.N.Sasipriya",
      "Dr.E.Gothai",
      "Mr.N.P.Saravanan",
      "Ms.K.Venu",
      "Mr.T.Arunkumar",
      "Ms.S.Ramya",
      
      // Panel 7 Supervisors (6 supervisors)
      "Ms.J.Gowthami",
      "Ms.S.Gayathri",
      "Mr.N.Aravindhraj",
      "Mr.K.Sudhakar",
      "Dr.K.Rajesh",
      "Ms.S.Selvya",
      
      // Panel 8 Supervisors (6 supervisors)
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

    // Organize supervisors by panel for cross-reviewing
    const panelSupervisors = {
      1: ["Dr.S.Malliga", "Mr.T.Kumaravel", "Ms.M.Kannukkiniyal", "Ms.P.Jeevitha", "Dr.C.S.Kanimozhi Selvi", "Ms.S.Mohana Saranya", "Ms.S.Ramana"],
      2: ["Ms.S.Mohanapriya", "Mr.K.Devendran", "Mr.M.Muthuraja", "Ms.K.T.Mohanapriya", "Dr.N.Shanthi", "Mr.B.Bizu", "Ms.P.Santhiya"],
      3: ["Dr.R.Thamilselvan", "Ms.C.Sagana", "Mr.V.Manimaran", "Ms.P.Yuvarani", "Ms.T.Vanaja", "Ms.A.Kiruthika", "Ms.T.E.Ramya"],
      4: ["Ms.P.Kalaivani", "Ms.T.Sathya", "Dr.K.Sangeetha", "Dr.K.Dinesh", "Ms.C.Roopa", "Dr.S.Shanthi"],
      5: ["Ms.S.Kavitha", "Ms.K.Suvalakshmi", "Dr.PCD.Kalaivaani", "Dr.P.S.Nandhini", "Ms.S.Kalpana", "Mr.K.Sureshkumar", "Dr.M.Geetha"],
      6: ["Dr.N.Sasipriya", "Dr.E.Gothai", "Mr.N.P.Saravanan", "Ms.K.Venu", "Mr.T.Arunkumar", "Ms.S.Ramya"],
      7: ["Ms.J.Gowthami", "Ms.S.Gayathri", "Mr.N.Aravindhraj", "Mr.K.Sudhakar", "Dr.K.Rajesh", "Ms.S.Selvya"],
      8: ["Dr.M.Selvamani", "Ms.P.Parameshwari", "Dr.S.Rajeshwari", "Mr.R.Manikandan", "Ms.M.Vijayalakshmi", "Dr.V.Padmapriya"]
    };

    console.log('👥 Creating student groups...');

    // Helper function to get reviewers for a group
    // Returns: [reviewer1, reviewer2, supervisor] - all from the same panel
    const getReviewers = (panelNum, supervisorName) => {
      const panelSupList = panelSupervisors[panelNum];
      const otherSupervisors = panelSupList.filter(s => s !== supervisorName);
      
      // Select 2 other supervisors from the same panel for cross-review
      const reviewer1 = otherSupervisors[Math.floor(Math.random() * otherSupervisors.length)];
      const remainingSupers = otherSupervisors.filter(s => s !== reviewer1);
      const reviewer2 = remainingSupers[Math.floor(Math.random() * remainingSupers.length)];
      
      return [
        supervisors[reviewer1]._id,
        supervisors[reviewer2]._id,
        supervisors[supervisorName]._id  // Supervisor also reviews
      ];
    };

   const studentGroupsData = [
    // Group 1 - Dr.S.Malliga
    {
      groupId: 'B10',
      panelNumber: 1,
      title: 'Project B10',
      supervisor: supervisors["Dr.S.Malliga"]._id,
      reviewers: getReviewers(1, "Dr.S.Malliga"),
      students: [
        { regNo: '23CSR086', name: 'INDHUJA V S' },
        { regNo: '23CSR117', name: 'KOWSHIK P' },
        { regNo: '23CSR091', name: 'JAYASURYA S' }
      ]
    },
    // Group 2 - Dr.S.Malliga
    {
      groupId: 'C01',
      panelNumber: 1,
      title: 'Project C01',
      supervisor: supervisors["Dr.S.Malliga"]._id,
      reviewers: getReviewers(1, "Dr.S.Malliga"),
      students: [
        { regNo: '23CSR126', name: 'MATHU MATHI M' },
        { regNo: '23CSR153', name: 'OBUPREETHI G' },
        { regNo: '23CSR167', name: 'PREM JASWANTH KS' }
      ]
    },
    // Group 3 - Dr.S.Malliga
    {
      groupId: 'C20',
      panelNumber: 1,
      title: 'Project C20',
      supervisor: supervisors["Dr.S.Malliga"]._id,
      reviewers: getReviewers(1, "Dr.S.Malliga"),
      students: [
        { regNo: '23CSR181', name: 'ROJITHA R' },
        { regNo: '23CSR133', name: 'MITHUN CHAKRAVARTHY Y' },
        { regNo: '23CSR175', name: 'RENUSRI R V' }
      ]
    },
    // Group 4 - Dr.C.S.Kanimozhi Selvi
    {
      groupId: 'A06',
      panelNumber: 2,
      title: 'Project A06',
      supervisor: supervisors["Dr.C.S.Kanimozhi Selvi"]._id,
      reviewers: getReviewers(2, "Dr.C.S.Kanimozhi Selvi"),
      students: [
        { regNo: '23CSR017', name: 'AMRITAMMBA S V' },
        { regNo: '23CSR049', name: 'DHARUN SIDDHARTH S P' },
        { regNo: '23CSL251', name: 'AKSHAY LAVAN S' }
      ]
    },
    // Group 5 - Dr.C.S.Kanimozhi Selvi
    {
      groupId: 'A07',
      panelNumber: 2,
      title: 'Project A07',
      supervisor: supervisors["Dr.C.S.Kanimozhi Selvi"]._id,
      reviewers: getReviewers(2, "Dr.C.S.Kanimozhi Selvi"),
      students: [
        { regNo: '23CSR019', name: 'ANISH KRISHNA S' },
        { regNo: '23CSR041', name: 'DEVA C' },
        { regNo: '23CSR028', name: 'ATHIL S' }
      ]
    },
    // Group 6 - Dr.C.S.Kanimozhi Selvi
    {
      groupId: 'C09',
      panelNumber: 2,
      title: 'Project C09',
      supervisor: supervisors["Dr.C.S.Kanimozhi Selvi"]._id,
      reviewers: getReviewers(2, "Dr.C.S.Kanimozhi Selvi"),
      students: [
        { regNo: '23CSR151', name: 'NIVEHA SREE S' },
        { regNo: '23CSR136', name: 'MOTHI BALAAJI V' },
        { regNo: '23CSR155', name: 'PADMAPRIYAA M A' }
      ]
    },
    // Group 7 - Dr.N.Shanthi
    {
      groupId: 'A02',
      panelNumber: 3,
      title: 'Project A02',
      supervisor: supervisors["Dr.N.Shanthi"]._id,
      reviewers: getReviewers(3, "Dr.N.Shanthi"),
      students: [
        { regNo: '23CSR009', name: 'ABINAYA C' },
        { regNo: '23CSR023', name: 'ARVIND R' },
        { regNo: '23CSR029', name: 'ATHISH M' }
      ]
    },
    // Group 8 - Dr.N.Shanthi
    {
      groupId: 'B05',
      panelNumber: 3,
      title: 'Project B05',
      supervisor: supervisors["Dr.N.Shanthi"]._id,
      reviewers: getReviewers(3, "Dr.N.Shanthi"),
      students: [
        { regNo: '23CSR075', name: 'HARIS P M' },
        { regNo: '23CSR097', name: 'KALANITHI M' },
        { regNo: '23CSR079', name: 'HARRITHASHRI S V' }
      ]
    },
    // Group 9 - Dr.N.Shanthi
    {
      groupId: 'D21',
      panelNumber: 3,
      title: 'Project D21',
      supervisor: supervisors["Dr.N.Shanthi"]._id,
      reviewers: getReviewers(3, "Dr.N.Shanthi"),
      students: [
        { regNo: '23CSR244', name: 'YAZHINI G P' },
        { regNo: '23CSR223', name: 'SUSMI P' },
        { regNo: '23CSR195', name: 'SARAN KUMAR S' }
      ]
    },
    // Group 10 - Dr.R.Thamilselvan
    {
      groupId: 'D02',
      panelNumber: 3,
      title: 'Project D02',
      supervisor: supervisors["Dr.R.Thamilselvan"]._id,
      reviewers: getReviewers(3, "Dr.R.Thamilselvan"),
      students: [
        { regNo: '23CSR198', name: 'SHANMATHI S' },
        { regNo: '23CSR220', name: 'SUHASH V' },
        { regNo: '23CSR235', name: 'VARUN PRASATH M A' }
      ]
    },
    // Group 11 - Dr.R.Thamilselvan
    {
      groupId: 'C21',
      panelNumber: 3,
      title: 'Project C21',
      supervisor: supervisors["Dr.R.Thamilselvan"]._id,
      reviewers: getReviewers(3, "Dr.R.Thamilselvan"),
      students: [
        { regNo: '23CSR183', name: 'SABARIRAM RAMPRAKASH PREMA' },
        { regNo: '23CSR146', name: 'NELLAI ABIRAM A C' },
        { regNo: '23CSR187', name: 'SAMYUTHA K' }
      ]
    },
    // Group 12 - Dr.R.Thamilselvan
    {
      groupId: 'D22',
      panelNumber: 3,
      title: 'Project D22',
      supervisor: supervisors["Dr.R.Thamilselvan"]._id,
      reviewers: getReviewers(3, "Dr.R.Thamilselvan"),
      students: [
        { regNo: '23CSR249', name: 'TARUN RAINA' },
        { regNo: '23CSR219', name: 'SUDHARSAN P S' },
        { regNo: '23CSR229', name: 'THIKISH S' },
        { regNo: '23CSR250', name: 'VANSH' }
      ]
    },
    // Group 13 - Dr.E.Gothai
    {
      groupId: 'B07',
      panelNumber: 4,
      title: 'Project B07',
      supervisor: supervisors["Dr.E.Gothai"]._id,
      reviewers: getReviewers(4, "Dr.E.Gothai"),
      students: [
        { regNo: '23CSR088', name: 'IRFANA SAJRIN M' },
        { regNo: '23CSR115', name: 'KISHORE S' },
        { regNo: '23CSL257', name: 'KRISHNAMOORTHI P' }
      ]
    },
    // Group 14 - Dr.E.Gothai
    {
      groupId: 'D04',
      panelNumber: 4,
      title: 'Project D04',
      supervisor: supervisors["Dr.E.Gothai"]._id,
      reviewers: getReviewers(4, "Dr.E.Gothai"),
      students: [
        { regNo: '23CSR202', name: 'SHUBHA SHREE S V' },
        { regNo: '23CSR224', name: 'SWEDA ELANGOVAN' },
        { regNo: '23CSR196', name: 'SATHYASEELAN S' }
      ]
    },
    // Group 15 - Dr.E.Gothai
    {
      groupId: 'A04',
      panelNumber: 4,
      title: 'Project A04',
      supervisor: supervisors["Dr.E.Gothai"]._id,
      reviewers: getReviewers(4, "Dr.E.Gothai"),
      students: [
        { regNo: '23CSR011', name: 'ABISHEK MAHESH' },
        { regNo: '23CSR025', name: 'ASHOK J' },
        { regNo: '23CSR061', name: 'GANIESGHAA S V' }
      ]
    },
    // Group 16 - Dr.K.Sangeetha
    {
      groupId: 'B03',
      panelNumber: 4,
      title: 'Project B03',
      supervisor: supervisors["Dr.K.Sangeetha"]._id,
      reviewers: getReviewers(4, "Dr.K.Sangeetha"),
      students: [
        { regNo: '23CSR067', name: 'GOWRISHANKAR A' },
        { regNo: '23CSR076', name: 'HARISANKAR S' },
        { regNo: '23CSR077', name: 'HARISH KANNAN N' }
      ]
    },
    // Group 17 - Dr.K.Sangeetha
    {
      groupId: 'B08',
      panelNumber: 4,
      title: 'Project B08',
      supervisor: supervisors["Dr.K.Sangeetha"]._id,
      reviewers: getReviewers(4, "Dr.K.Sangeetha"),
      students: [
        { regNo: '23CSR084', name: 'HEMALEKHA R' },
        { regNo: '23CSR101', name: 'KARISNI D' },
        { regNo: '23CSR095', name: 'KAAVIYASRY RB' }
      ]
    },
    // Group 18 - Dr.K.Sangeetha
    {
      groupId: 'B09',
      panelNumber: 4,
      title: 'Project B09',
      supervisor: supervisors["Dr.K.Sangeetha"]._id,
      reviewers: getReviewers(4, "Dr.K.Sangeetha"),
      students: [
        { regNo: '23CSR085', name: 'HEMAVATHI KS' },
        { regNo: '23CSR121', name: 'MANIMEGALAI D' },
        { regNo: '23CSR111', name: 'KIRUBASRI P' }
      ]
    },
    // Group 19 - Dr.S.Shanthi
    {
      groupId: 'A03',
      panelNumber: 4,
      title: 'Project A03',
      supervisor: supervisors["Dr.S.Shanthi"]._id,
      reviewers: getReviewers(4, "Dr.S.Shanthi"),
      students: [
        { regNo: '23CSR010', name: 'ABINAYA SRI J' },
        { regNo: '23CSR038', name: 'DANUSH P' },
        { regNo: '23CSR037', name: 'CHANDRU K' }
      ]
    },
    // Group 20 - Dr.S.Shanthi
    {
      groupId: 'A14',
      panelNumber: 4,
      title: 'Project A14',
      supervisor: supervisors["Dr.S.Shanthi"]._id,
      reviewers: getReviewers(4, "Dr.S.Shanthi"),
      students: [
        { regNo: '23CSR046', name: 'DHARSHINI K' },
        { regNo: '23CSR026', name: 'ASHWINTH D K' },
        { regNo: '23CSL253', name: 'BHARATHVAJ N.G' }
      ]
    },
    // Group 21 - Dr.S.Shanthi
    {
      groupId: 'D10',
      panelNumber: 4,
      title: 'Project D10',
      supervisor: supervisors["Dr.S.Shanthi"]._id,
      reviewers: getReviewers(4, "Dr.S.Shanthi"),
      students: [
        { regNo: '23CSR216', name: 'SUBAHARINI C' },
        { regNo: '23CSR194', name: 'SANTHIYA N' },
        { regNo: '23CSR247', name: 'YUTHITHA N' }
      ]
    },
    // Group 22 - Dr.PCD.Kalaivaani
    {
      groupId: 'C03',
      panelNumber: 5,
      title: 'Project C03',
      supervisor: supervisors["Dr.PCD.Kalaivaani"]._id,
      reviewers: getReviewers(5, "Dr.PCD.Kalaivaani"),
      students: [
        { regNo: '23CSR132', name: 'MIDUNAVARSHINI S' },
        { regNo: '23CSR143', name: 'NAVEEN S' },
        { regNo: '23CSR179', name: 'ROHINVARSHINI S P' }
      ]
    },
    // Group 23 - Dr.PCD.Kalaivaani
    {
      groupId: 'C17',
      panelNumber: 5,
      title: 'Project C17',
      supervisor: supervisors["Dr.PCD.Kalaivaani"]._id,
      reviewers: getReviewers(5, "Dr.PCD.Kalaivaani"),
      students: [
        { regNo: '23CSR173', name: 'RATHIDEVI K' },
        { regNo: '23CSR171', name: 'RAGUL MADHAVAN S' },
        { regNo: '23CSR164', name: 'PRASANNAKARTHIK S' }
      ]
    },
    // Group 24 - Dr.PCD.Kalaivaani
    {
      groupId: 'D11',
      panelNumber: 5,
      title: 'Project D11',
      supervisor: supervisors["Dr.PCD.Kalaivaani"]._id,
      reviewers: getReviewers(5, "Dr.PCD.Kalaivaani"),
      students: [
        { regNo: '23CSR217', name: 'SUDARSANAA MATHAN' },
        { regNo: '23CSR193', name: 'SANTHEESH S' },
        { regNo: '23CSR227', name: 'THARANEESH RAJAN N' }
      ]
    },
    // Group 25 - Dr.M.Geetha
    {
      groupId: 'C07',
      panelNumber: 5,
      title: 'Project C07',
      supervisor: supervisors["Dr.M.Geetha"]._id,
      reviewers: getReviewers(5, "Dr.M.Geetha"),
      students: [
        { regNo: '23CSR145', name: 'NAVEEN SRINIVAS V' },
        { regNo: '23CSR130', name: 'MENAHA R' },
        { regNo: '23CSR178', name: 'RITHISH R' }
      ]
    },
    // Group 26 - Dr.M.Geetha
    {
      groupId: 'C19',
      panelNumber: 5,
      title: 'Project C19',
      supervisor: supervisors["Dr.M.Geetha"]._id,
      reviewers: getReviewers(5, "Dr.M.Geetha"),
      students: [
        { regNo: '23CSR177', name: 'RITHANYA R' },
        { regNo: '23CSR148', name: 'NISHANTHINI R' },
        { regNo: '23CSL264', name: 'SRIDHAR K' }
      ]
    },
    // Group 27 - Mr.N.P.Saravanan
    {
      groupId: 'C02',
      panelNumber: 1,
      title: 'Project C02',
      supervisor: supervisors["Mr.N.P.Saravanan"]._id,
      reviewers: getReviewers(1, "Mr.N.P.Saravanan"),
      students: [
        { regNo: '23CSR129', name: 'MEGHA E G' },
        { regNo: '23CSR156', name: 'PARTHIPAN MUTHUSWAMY' },
        { regNo: '23CSR186', name: 'SAILESH A R' }
      ]
    },
    // Group 28 - Mr.N.P.Saravanan
    {
      groupId: 'C16',
      panelNumber: 1,
      title: 'Project C16',
      supervisor: supervisors["Mr.N.P.Saravanan"]._id,
      reviewers: getReviewers(1, "Mr.N.P.Saravanan"),
      students: [
        { regNo: '23CSR172', name: 'RAMNATH BASKAR' },
        { regNo: '23CSR176', name: 'RITHAN A K' },
        { regNo: '23CSR137', name: 'MOUNISH C' }
      ]
    },
    // Group 29 - Ms.N.Sasipriyaa
    {
      groupId: 'B16',
      panelNumber: 6,
      title: 'Project B16',
      supervisor: supervisors["Dr.N.Sasipriya"]._id,
      reviewers: getReviewers(6, "Dr.N.Sasipriya"),
      students: [
        { regNo: '23CSR107', name: 'KAVYA P' },
        { regNo: '23CSR065', name: 'GOPI SANKAR M' },
        { regNo: '23CSL258', name: 'MYLAANANTH G T' }
      ]
    },
    // Group 30 - Ms.N.Sasipriyaa
    {
      groupId: 'B19',
      panelNumber: 6,
      title: 'Project B19',
      supervisor: supervisors["Dr.N.Sasipriya"]._id,
      reviewers: getReviewers(6, "Dr.N.Sasipriya"),
      students: [
        { regNo: '23CSR110', name: 'KIRAN SEKAR C' },
        { regNo: '23CSR124', name: 'MANOJ P' },
        { regNo: '23CSR119', name: 'LOKESH P' }
      ]
    },
    // Group 31 - Ms.S.Ramya
    {
      groupId: 'B13',
      panelNumber: 6,
      title: 'Project B13',
      supervisor: supervisors["Ms.S.Ramya"]._id,
      reviewers: getReviewers(6, "Ms.S.Ramya"),
      students: [
        { regNo: '23CSR100', name: 'KANISHKAA BOOPATHI RAAJ' },
        { regNo: '23CSR102', name: 'KARTHIK PRANAV SIVARAJ' },
        { regNo: '23CSR064', name: 'GOKUL C' }
      ]
    },
    // Group 32 - Ms.S.Ramya
    {
      groupId: 'D03',
      panelNumber: 6,
      title: 'Project D03',
      supervisor: supervisors["Ms.S.Ramya"]._id,
      reviewers: getReviewers(6, "Ms.S.Ramya"),
      students: [
        { regNo: '23CSR200', name: 'SHASWATTH D' },
        { regNo: '23CSR241', name: 'VISHNUDHAS S' },
        { regNo: '23CSR248', name: 'YUVANSHANKAR S' }
      ]
    },
    // Group 33 - Mr.K.Devendran
    {
      groupId: 'A10',
      panelNumber: 2,
      title: 'Project A10',
      supervisor: supervisors["Mr.K.Devendran"]._id,
      reviewers: getReviewers(2, "Mr.K.Devendran"),
      students: [
        { regNo: '23CSR039', name: 'DEEKSHITAA R' },
        { regNo: '23CSR060', name: 'ENIYA S' },
        { regNo: '23CSR035', name: 'BHAVADHARANI S' }
      ]
    },
    // Group 34 - Mr.K.Devendran
    {
      groupId: 'A13',
      panelNumber: 2,
      title: 'Project A13',
      supervisor: supervisors["Mr.K.Devendran"]._id,
      reviewers: getReviewers(2, "Mr.K.Devendran"),
      students: [
        { regNo: '23CSR045', name: 'DHARSHANA R' },
        { regNo: '23CSR055', name: 'DINU ANAND C R' },
        { regNo: '23CSR033', name: 'BHARNEEDHARAN S' }
      ]
    },
    // Group 35 - Mr.B.Bizu
    {
      groupId: 'B14',
      panelNumber: 3,
      title: 'Project B14',
      supervisor: supervisors["Mr.B.Bizu"]._id,
      reviewers: getReviewers(3, "Mr.B.Bizu"),
      students: [
        { regNo: '23CSR103', name: 'KARTHIKA S' },
        { regNo: '23CSR099', name: 'KAMALRAJ I' },
        { regNo: '22CSR163', name: 'ROHAAN P S' }
      ]
    },
    // Group 36 - Mr.B.Bizu
    {
      groupId: 'D01',
      panelNumber: 3,
      title: 'Project D01',
      supervisor: supervisors["Mr.B.Bizu"]._id,
      reviewers: getReviewers(3, "Mr.B.Bizu"),
      students: [
        { regNo: '23CSR190', name: 'SANJAYKUMAR P' },
        { regNo: '23CSR199', name: 'SHASWANTH R' },
        { regNo: '23CSR189', name: 'SANJAY P' }
      ]
    },
    // Group 37 - Ms.C.Sagana
    {
      groupId: 'A01',
      panelNumber: 3,
      title: 'Project A01',
      supervisor: supervisors["Ms.C.Sagana"]._id,
      reviewers: getReviewers(3, "Ms.C.Sagana"),
      students: [
        { regNo: '23CSR007', name: 'ABINANDHAN S' },
        { regNo: '23CSR032', name: 'BHAGATH KRISHNA S' },
        { regNo: '23CSR003', name: 'ABDUL RAHMAN N' }
      ]
    },
    // Group 38 - Ms.C.Sagana
    {
      groupId: 'A18',
      panelNumber: 3,
      title: 'Project A18',
      supervisor: supervisors["Ms.C.Sagana"]._id,
      reviewers: getReviewers(3, "Ms.C.Sagana"),
      students: [
        { regNo: '23CSR052', name: 'DHIVYADHARSHINI E' },
        { regNo: '23CSR059', name: 'DURGA S' },
        { regNo: '23CSR006', name: 'ABHITHA M' }
      ]
    },
    // Group 39 - Dr.K.Dinesh
    {
      groupId: 'A17',
      panelNumber: 4,
      title: 'Project A17',
      supervisor: supervisors["Dr.K.Dinesh"]._id,
      reviewers: getReviewers(4, "Dr.K.Dinesh"),
      students: [
        { regNo: '23CSR050', name: 'DHEEPISHA G' },
        { regNo: '23CSR001', name: 'AADHI PRANESH S S' },
        { regNo: '23CSR005', name: 'ABHINAV KRISHNA B' }
      ]
    },
    // Group 40 - Dr.K.Dinesh
    {
      groupId: 'B15',
      panelNumber: 4,
      title: 'Project B15',
      supervisor: supervisors["Dr.K.Dinesh"]._id,
      reviewers: getReviewers(4, "Dr.K.Dinesh"),
      students: [
        { regNo: '23CSR106', name: 'KAVIYA R' },
        { regNo: '23CSR105', name: 'KAVIN R' },
        { regNo: '23CSR120', name: 'MANEDEEP M' }
      ]
    },
    // Group 41 - Ms.S.Mohana Saranya
    {
      groupId: 'B01',
      panelNumber: 1,
      title: 'Project B01',
      supervisor: supervisors["Ms.S.Mohana Saranya"]._id,
      reviewers: getReviewers(1, "Ms.S.Mohana Saranya"),
      students: [
        { regNo: '23CSR063', name: 'GOKILA S' },
        { regNo: '23CSR096', name: 'KALAIYARASU T' },
        { regNo: '23CSR098', name: 'KALI THIRESH K' }
      ]
    },
    // Group 42 - Ms.S.Mohana Saranya
    {
      groupId: 'B17',
      panelNumber: 1,
      title: 'Project B17',
      supervisor: supervisors["Ms.S.Mohana Saranya"]._id,
      reviewers: getReviewers(1, "Ms.S.Mohana Saranya"),
      students: [
        { regNo: '23CSR108', name: 'KAVYADARSHINI M' },
        { regNo: '23CSR116', name: 'KISHORE SANKAR G' },
        { regNo: '23CSR081', name: 'HARSHINI C R' }
      ]
    },
    // Group 43 - Ms.S.Mohanapriya
    {
      groupId: 'C06',
      panelNumber: 2,
      title: 'Project C06',
      supervisor: supervisors["Ms.S.Mohanapriya"]._id,
      reviewers: getReviewers(2, "Ms.S.Mohanapriya"),
      students: [
        { regNo: '23CSR142', name: 'NANTHITHA P' },
        { regNo: '23CSR144', name: 'NAVEEN S S' },
        { regNo: '23CSR162', name: 'PRANAAV G' }
      ]
    },
    // Group 44 - Ms.S.Mohanapriya
    {
      groupId: 'C12',
      panelNumber: 2,
      title: 'Project C12',
      supervisor: supervisors["Ms.S.Mohanapriya"]._id,
      reviewers: getReviewers(2, "Ms.S.Mohanapriya"),
      students: [
        { regNo: '23CSR159', name: 'PRADAKSHINA B' },
        { regNo: '23CSR170', name: 'RAGAVI R' },
        { regNo: '23CSR160', name: 'PRAHADHEESH S' }
      ]
    },
    // Group 45 - Dr.P.S.Nandhini
    {
      groupId: 'A08',
      panelNumber: 5,
      title: 'Project A08',
      supervisor: supervisors["Dr.P.S.Nandhini"]._id,
      reviewers: getReviewers(5, "Dr.P.S.Nandhini"),
      students: [
        { regNo: '23CSR030', name: 'ATHVAITHA E' },
        { regNo: '23CSR024', name: 'ASHIFA K' },
        { regNo: '23CSR014', name: 'AGATHEESHWARAN S V' }
      ]
    },
    // Group 46 - Dr.P.S.Nandhini
    {
      groupId: 'D20',
      panelNumber: 5,
      title: 'Project D20',
      supervisor: supervisors["Dr.P.S.Nandhini"]._id,
      reviewers: getReviewers(5, "Dr.P.S.Nandhini"),
      students: [
        { regNo: '23CSR242', name: 'VISHNUMANIKANDAN T' },
        { regNo: '23CSR222', name: 'SURIYAA B K' },
        { regNo: '23CRL266', name: 'THARNEESH S R' }
      ]
    },
    // Group 47 - Ms.K.Venu
    {
      groupId: 'A15',
      panelNumber: 6,
      title: 'Project A15',
      supervisor: supervisors["Ms.K.Venu"]._id,
      reviewers: getReviewers(6, "Ms.K.Venu"),
      students: [
        { regNo: '23CSR047', name: 'DHARSHINI S' },
        { regNo: '23CSR056', name: 'DIVYA A' },
        { regNo: '23CSR002', name: 'AAKAASH SANJEEVI K S' }
      ]
    },
    // Group 48 - Ms.K.Venu
    {
      groupId: 'A22',
      panelNumber: 6,
      title: 'Project A22',
      supervisor: supervisors["Ms.K.Venu"]._id,
      reviewers: getReviewers(6, "Ms.K.Venu"),
      students: [
        { regNo: '23CSR062', name: 'GOBIKA R' },
        { regNo: '23CSR018', name: 'ANBUSELVAM N' },
        { regNo: '23CSR008', name: 'ABINANDHANA S. G' },
        { regNo: '22CSR090', name: 'KARUNYA .S' }
      ]
    },
    // Group 49 - Ms.J.Gowthami
    {
      groupId: 'B04',
      panelNumber: 7,
      title: 'Project B04',
      supervisor: supervisors["Ms.J.Gowthami"]._id,
      reviewers: getReviewers(7, "Ms.J.Gowthami"),
      students: [
        { regNo: '23CSR070', name: 'HAARINI S' },
        { regNo: '23CSR068', name: 'GOWTHAM CD' },
        { regNo: '23CSL255', name: 'HARINI PRIYA M' }
      ]
    },
    // Group 50 - Ms.J.Gowthami
    {
      groupId: 'B22',
      panelNumber: 7,
      title: 'Project B22',
      supervisor: supervisors["Ms.J.Gowthami"]._id,
      reviewers: getReviewers(7, "Ms.J.Gowthami"),
      students: [
        { regNo: '23CSR122', name: 'K.MANISHA' },
        { regNo: '23CSR069', name: 'R.GOWTHAM' },
        { regNo: '23CSL259', name: 'PHOEBE K J' }
      ]
    },
    // Group 51 - Ms.T.E.Ramya
    {
      groupId: 'C13',
      panelNumber: 3,
      title: 'Project C13',
      supervisor: supervisors["Ms.T.E.Ramya"]._id,
      reviewers: getReviewers(3, "Ms.T.E.Ramya"),
      students: [
        { regNo: '23CSR165', name: 'PRATEEKSHA G K' },
        { regNo: '23CSR163', name: 'PRANEESH C' },
        { regNo: '23CSR161', name: 'PRAJIT PRANAV K' }
      ]
    },
    // Group 52 - Ms.T.E.Ramya
    {
      groupId: 'C18',
      panelNumber: 3,
      title: 'Project C18',
      supervisor: supervisors["Ms.T.E.Ramya"]._id,
      reviewers: getReviewers(3, "Ms.T.E.Ramya"),
      students: [
        { regNo: '23CSR174', name: 'REDHANI.T.V' },
        { regNo: '23CSR184', name: 'SABARISH.K.S' },
        { regNo: '23CSR149', name: 'NITHEESH.S' }
      ]
    },
    // Group 53 - Ms.S.Gayathri
    {
      groupId: 'D12',
      panelNumber: 7,
      title: 'Project D12',
      supervisor: supervisors["Ms.S.Gayathri"]._id,
      reviewers: getReviewers(7, "Ms.S.Gayathri"),
      students: [
        { regNo: '23CSR221', name: 'SUJITHA K' },
        { regNo: '23CSR245', name: 'YAZHINI K' },
        { regNo: '23CSR237', name: 'VIGNESH A S' }
      ]
    },
    // Group 54 - Ms.S.Gayathri
    {
      groupId: 'A21',
      panelNumber: 7,
      title: 'Project A21',
      supervisor: supervisors["Ms.S.Gayathri"]._id,
      reviewers: getReviewers(7, "Ms.S.Gayathri"),
      students: [
        { regNo: '23CSR058', name: 'Divyabharathi N' },
        { regNo: '23CSR015', name: 'Aishvarrya P R' },
        { regNo: '23CSR021', name: 'Aravinth L' }
      ]
    },
    // Group 55 - Ms.R.S.Shudapreyaa
    {
      groupId: 'B06',
      panelNumber: 8,
      title: 'Project B06',
      supervisor: supervisors["Ms.S.Ramya"]._id,
      reviewers: getReviewers(8, "Ms.S.Ramya"),
      students: [
        { regNo: '23CSR078', name: 'HARISH SRI RAGUNATH V' },
        { regNo: '23CSR089', name: 'JAIYANTH T' },
        { regNo: '23CSR073', name: 'HARI PRASATH G' }
      ]
    },
    // Group 56 - Ms.R.S.Shudapreyaa
    {
      groupId: 'B20',
      panelNumber: 8,
      title: 'Project B20',
      supervisor: supervisors["Ms.S.Ramya"]._id,
      reviewers: getReviewers(8, "Ms.S.Ramya"),
      students: [
        { regNo: '23CSR112', name: 'KIRUTHICK B' },
        { regNo: '23CSR071', name: 'HARI KIRUTHIK G R' },
        { regNo: '23CSR090', name: 'JAYARAJ M' }
      ]
    },
    // Group 57 - Ms.S.Kavitha
    {
      groupId: 'A11',
      panelNumber: 5,
      title: 'Project A11',
      supervisor: supervisors["Ms.S.Kavitha"]._id,
      reviewers: getReviewers(5, "Ms.S.Kavitha"),
      students: [
        { regNo: '23CSR040', name: 'DEEPIKA M' },
        { regNo: '23CSR031', name: 'BAWYASRI K' },
        { regNo: '23CSR043', name: 'DHANUSH S' }
      ]
    },
    // Group 58 - Ms.S.Kavitha
    {
      groupId: 'B18',
      panelNumber: 5,
      title: 'Project B18',
      supervisor: supervisors["Ms.S.Kavitha"]._id,
      reviewers: getReviewers(5, "Ms.S.Kavitha"),
      students: [
        { regNo: '23CSR109', name: 'KEERTHIKA V' },
        { regNo: '23CSR113', name: 'KIRUTHIKA A' },
        { regNo: '23CSR092', name: 'JEEVIGA SK' }
      ]
    },
    // Group 59 - Mr.M.Muthuraja
    {
      groupId: 'B02',
      panelNumber: 1,
      title: 'Project B02',
      supervisor: supervisors["Mr.M.Muthuraja"]._id,
      reviewers: getReviewers(1, "Mr.M.Muthuraja"),
      students: [
        { regNo: '23CSR066', name: 'GOVARDHAN T' },
        { regNo: '23CSR114', name: 'KISHORE KUMAR R N' },
        { regNo: '23CSR083', name: 'HARSSHITH S' }
      ]
    },
    // Group 60 - Mr.M.Muthuraja
    {
      groupId: 'C14',
      panelNumber: 1,
      title: 'Project C14',
      supervisor: supervisors["Mr.M.Muthuraja"]._id,
      reviewers: getReviewers(1, "Mr.M.Muthuraja"),
      students: [
        { regNo: '23CSR168', name: 'PUSHPASHRI P' },
        { regNo: '23CSR128', name: 'MEGATHILAGAVATHY S' },
        { regNo: '23CSL262', name: 'SANDHYA N' }
      ]
    },
    // Group 61 - Ms.P.Santhiya
    {
      groupId: 'D06',
      panelNumber: 2,
      title: 'Project D06',
      supervisor: supervisors["Ms.P.Santhiya"]._id,
      reviewers: getReviewers(2, "Ms.P.Santhiya"),
      students: [
        { regNo: '23CSR206', name: 'SOBIKA E' },
        { regNo: '23CSR192', name: 'SANSANA M' },
        { regNo: '23CSL265', name: 'SUJITH' }
      ]
    },
    // Group 62 - Ms.P.Santhiya
    {
      groupId: 'D09',
      panelNumber: 2,
      title: 'Project D09',
      supervisor: supervisors["Ms.P.Santhiya"]._id,
      reviewers: getReviewers(2, "Ms.P.Santhiya"),
      students: [
        { regNo: '23CSR215', name: 'SRIMATHI T' },
        { regNo: '23CSR236', name: 'VENKATDHARSHINI V' },
        { regNo: '23CSR238', name: 'VIJAYPRIYAN S' }
      ]
    },
    // Group 63 - Mr.V.Manimaran
    {
      groupId: 'A12',
      panelNumber: 3,
      title: 'Project A12',
      supervisor: supervisors["Mr.V.Manimaran"]._id,
      reviewers: getReviewers(3, "Mr.V.Manimaran"),
      students: [
        { regNo: '23CSR044', name: 'DHARANEESH S S' },
        { regNo: '23CSR013', name: 'AGALYA S' },
        { regNo: '23CSR051', name: 'DHINAGAR B' }
      ]
    },
    // Group 64 - Mr.V.Manimaran
    {
      groupId: 'A16',
      panelNumber: 3,
      title: 'Project A16',
      supervisor: supervisors["Mr.V.Manimaran"]._id,
      reviewers: getReviewers(3, "Mr.V.Manimaran"),
      students: [
        { regNo: '23CSR048', name: 'DHARSSENE K B' },
        { regNo: '23CSR057', name: 'DIVYA SREE N' },
        { regNo: '23CSL252', name: 'ARUN K S' }
      ]
    },
    // Group 65 - Ms.P.Kalaivani
    {
      groupId: 'A05',
      panelNumber: 3,
      title: 'Project A05',
      supervisor: supervisors["Ms.P.Kalaivani"]._id,
      reviewers: getReviewers(3, "Ms.P.Kalaivani"),
      students: [
        { regNo: '23CSR012', name: 'ABIWARSHINI A' },
        { regNo: '23CSR016', name: 'AKILA K' },
        { regNo: '23CSR004', name: 'ABHINAV K' }
      ]
    },
    // Group 66 - Ms.P.Kalaivani
    {
      groupId: 'D16',
      panelNumber: 3,
      title: 'Project D16',
      supervisor: supervisors["Ms.P.Kalaivani"]._id,
      reviewers: getReviewers(3, "Ms.P.Kalaivani"),
      students: [
        { regNo: '23CSR231', name: 'VAISHNAVI S' },
        { regNo: '23CSR212', name: 'SREYA R' },
        { regNo: '23CSR213', name: 'SRIAKASH .I.M' }
      ]
    },
    // Group 67 - Ms.C.Roopa
    {
      groupId: 'D07',
      panelNumber: 4,
      title: 'Project D07',
      supervisor: supervisors["Ms.C.Roopa"]._id,
      reviewers: getReviewers(4, "Ms.C.Roopa"),
      students: [
        { regNo: '23CSR208', name: 'SONIKA M' },
        { regNo: '23CSR191', name: 'SANMITHA P' },
        { regNo: '23CSL267', name: 'VARSHINI S' }
      ]
    },
    // Group 68 - Ms.C.Roopa
    {
      groupId: 'D17',
      panelNumber: 4,
      title: 'Project D17',
      supervisor: supervisors["Ms.C.Roopa"]._id,
      reviewers: getReviewers(4, "Ms.C.Roopa"),
      students: [
        { regNo: '23CSR232', name: 'VARNIKA S' },
        { regNo: '23CSR211', name: 'SOWMIYA M V' },
        { regNo: '23CSR218', name: 'SUDEEP K' }
      ]
    },
    // Group 69 - Ms.K.Suvalakshmi
    {
      groupId: 'B11',
      panelNumber: 5,
      title: 'Project B11',
      supervisor: supervisors["Ms.K.Suvalakshmi"]._id,
      reviewers: getReviewers(5, "Ms.K.Suvalakshmi"),
      students: [
        { regNo: '23CSR087', name: 'INIKA P S' },
        { regNo: '23CSR094', name: 'JOSHNA K' },
        { regNo: '23CSR104', name: 'KATHIR M' }
      ]
    },
    // Group 70 - Ms.K.Suvalakshmi
    {
      groupId: 'C11',
      panelNumber: 5,
      title: 'Project C11',
      supervisor: supervisors["Ms.K.Suvalakshmi"]._id,
      reviewers: getReviewers(5, "Ms.K.Suvalakshmi"),
      students: [
        { regNo: '23CSR158', name: 'PAVISHA S' },
        { regNo: '23CSR157', name: 'PAVIN R' },
        { regNo: '23CSL263', name: 'SARVESHWARAN S' }
      ]
    },
    // Group 71 - Mr.K.Suresh Kumar
    {
      groupId: 'A09',
      panelNumber: 5,
      title: 'Project A09',
      supervisor: supervisors["Mr.K.Sureshkumar"]._id,
      reviewers: getReviewers(5, "Mr.K.Sureshkumar"),
      students: [
        { regNo: '23CSR034', name: 'BHARANIDHARAN K' },
        { regNo: '23CSR036', name: 'BHUPESH SANTHA KUMAR' },
        { regNo: '23CSL254', name: 'DHARSAN S P' }
      ]
    },
    // Group 72 - Mr.K.Suresh Kumar
    {
      groupId: 'D15',
      panelNumber: 5,
      title: 'Project D15',
      supervisor: supervisors["Mr.K.Sureshkumar"]._id,
      reviewers: getReviewers(5, "Mr.K.Sureshkumar"),
      students: [
        { regNo: '23CSR228', name: 'THARUNKUMAR M' },
        { regNo: '23CSR197', name: 'SHABHARISH P' },
        { regNo: '23CSR207', name: 'SOLAIRAJ R' }
      ]
    },
    // Group 73 - Mr.T.Arunkumar
    {
      groupId: 'C08',
      panelNumber: 6,
      title: 'Project C08',
      supervisor: supervisors["Mr.T.Arunkumar"]._id,
      reviewers: getReviewers(6, "Mr.T.Arunkumar"),
      students: [
        { regNo: '23CSR147', name: 'NESHA R K' },
        { regNo: '23CSR131', name: 'MIDUNA R' },
        { regNo: '23CSR180', name: 'ROHITH O R' }
      ]
    },
    // Group 74 - Mr.T.Arunkumar
    {
      groupId: 'C15',
      panelNumber: 6,
      title: 'Project C15',
      supervisor: supervisors["Mr.T.Arunkumar"]._id,
      reviewers: getReviewers(6, "Mr.T.Arunkumar"),
      students: [
        { regNo: '23CSR169', name: 'RAGAVI K' },
        { regNo: '23CSR127', name: 'MEDHUNA P' },
        { regNo: '23CSR166', name: 'PRAVEENA S' }
      ]
    },
    // Group 75 - Ms.M.Kannukkiniyal
    {
      groupId: 'C05',
      panelNumber: 1,
      title: 'Project C05',
      supervisor: supervisors["Ms.M.Kannukkiniyal"]._id,
      reviewers: getReviewers(1, "Ms.M.Kannukkiniyal"),
      students: [
        { regNo: '23CSR140', name: 'NANDHA KUMAR S' },
        { regNo: '23CSR138', name: 'MUGILAN K S' },
        { regNo: '23CSR141', name: 'NANDHINI A' }
      ]
    },
    // Group 76 - Ms.M.Kannukkiniyal
    {
      groupId: 'C22',
      panelNumber: 1,
      title: 'Project C22',
      supervisor: supervisors["Ms.M.Kannukkiniyal"]._id,
      reviewers: getReviewers(1, "Ms.M.Kannukkiniyal"),
      students: [
        { regNo: '23CSR185', name: 'SABARNA KRISHNAVENI BALASUBRAMANIAN' },
        { regNo: '23CSR182', name: 'ROSHINNI S' },
        { regNo: '23CSR152', name: 'NIVETHA S' }
      ]
    },
    // Group 77 - Mr.N.Aravindhraj
    {
      groupId: 'B12',
      panelNumber: 7,
      title: 'Project B12',
      supervisor: supervisors["Mr.N.Aravindhraj"]._id,
      reviewers: getReviewers(7, "Mr.N.Aravindhraj"),
      students: [
        { regNo: '23CSR082', name: 'HARSHINI E' },
        { regNo: '23CSR093', name: 'JIVI ASHWIN B' },
        { regNo: '23CSR080', name: 'HARSADH PERUMAL' }
      ]
    },
    // Group 78 - Mr.N.Aravindhraj
    {
      groupId: 'B21',
      panelNumber: 7,
      title: 'Project B21',
      supervisor: supervisors["Mr.N.Aravindhraj"]._id,
      reviewers: getReviewers(7, "Mr.N.Aravindhraj"),
      students: [
        { regNo: '23CSR118', name: 'LAKSHMI NARAYAN R' },
        { regNo: '23CSR125', name: 'MANOJH B' },
        { regNo: '23CSR123', name: 'MANOJ I' }
      ]
    },
    // Group 79 - Ms.K.T.Mohanapriya
    {
      groupId: 'C04',
      panelNumber: 2,
      title: 'Project C04',
      supervisor: supervisors["Ms.K.T.Mohanapriya"]._id,
      reviewers: getReviewers(2, "Ms.K.T.Mohanapriya"),
      students: [
        { regNo: '23CSR139', name: 'MUTHURAJ D' },
        { regNo: '23CSR134', name: 'MOHAMED FAHEEM ASHAR M M' },
        { regNo: '23CSL261', name: 'RAVIPRASANTH R' }
      ]
    },
    // Group 80 - Ms.S.Ramana
    {
      groupId: 'D05',
      panelNumber: 1,
      title: 'Project D05',
      supervisor: supervisors["Ms.S.Ramana"]._id,
      reviewers: getReviewers(1, "Ms.S.Ramana"),
      students: [
        { regNo: '23CSR205', name: 'SIVARANJANI S' },
        { regNo: '23CSR243', name: 'YAHYA IMTHIYAS S' },
        { regNo: '23CSR188', name: 'SANJAI PRAKASH M' }
      ]
    },
    // Group 81 - Ms.S.Ramana
    {
      groupId: 'D18',
      panelNumber: 1,
      title: 'Project D18',
      supervisor: supervisors["Ms.S.Ramana"]._id,
      reviewers: getReviewers(1, "Ms.S.Ramana"),
      students: [
        { regNo: '23CSR233', name: 'VARSHINI S' },
        { regNo: '23CSR230', name: 'UDHAYANITHI M P' },
        { regNo: '23CSR204', name: 'SIRUSTTIKAA M' }
      ]
    },
    // Group 82 - Ms.S.Kalpana
    {
      groupId: 'D13',
      panelNumber: 5,
      title: 'Project D13',
      supervisor: supervisors["Ms.S.Kalpana"]._id,
      reviewers: getReviewers(5, "Ms.S.Kalpana"),
      students: [
        { regNo: '23CSR225', name: 'SWETHA D' },
        { regNo: '23CSR239', name: 'VINISH S' },
        { regNo: '23CSR214', name: 'SRIMATHI S' }
      ]
    },
    // Group 83 - Ms.P.Jeevitha
    {
      groupId: 'A19',
      panelNumber: 2,
      title: 'Project A19',
      supervisor: supervisors["Ms.P.Jeevitha"]._id,
      reviewers: getReviewers(2, "Ms.P.Jeevitha"),
      students: [
        { regNo: '23CSR053', name: 'DILSHAN S' },
        { regNo: '23CSR022', name: 'ARULSURIYA S' },
        { regNo: '23CSR027', name: 'ASWIN E' }
      ]
    },
    // Group 84 - Ms.P.Yuvarani
    {
      groupId: 'A20',
      panelNumber: 3,
      title: 'Project A20',
      supervisor: supervisors["Ms.P.Yuvarani"]._id,
      reviewers: getReviewers(3, "Ms.P.Yuvarani"),
      students: [
        { regNo: '23CSR054', name: 'DINESHBALAJI A' },
        { regNo: '23CSR042', name: 'DHAKSHANESH R' },
        { regNo: '23CSR020', name: 'ARAVINDAN T' }
      ]
    },
    // Group 85 - Ms.P.Yuvarani
    {
      groupId: 'D14',
      panelNumber: 3,
      title: 'Project D14',
      supervisor: supervisors["Ms.P.Yuvarani"]._id,
      reviewers: getReviewers(3, "Ms.P.Yuvarani"),
      students: [
        { regNo: '23CSR226', name: 'TAMIL VAANI D R' },
        { regNo: '23CSR201', name: 'SHOBIYA S' },
        { regNo: '23CSR240', name: 'VISHAL K' }
      ]
    },
    // Group 86 - Ms.T.Sathya
    {
      groupId: 'D19',
      panelNumber: 4,
      title: 'Project D19',
      supervisor: supervisors["Ms.T.Sathya"]._id,
      reviewers: getReviewers(4, "Ms.T.Sathya"),
      students: [
        { regNo: '23CSR234', name: 'N.VARUN KUMAR' },
        { regNo: '23CSR203', name: 'M.SHUVIK' },
        { regNo: '23CSL268', name: 'P. YUVANRAJ' }
      ]
    },
    // Group 87 - Mr.K.Sudhakar
    {
      groupId: 'D08',
      panelNumber: 7,
      title: 'Project D08',
      supervisor: supervisors["Mr.K.Sudhakar"]._id,
      reviewers: getReviewers(7, "Mr.K.Sudhakar"),
      students: [
        { regNo: '23CSR209', name: 'SOUMYA K' },
        { regNo: '23CSR210', name: 'SOUNDARIYA M' },
        { regNo: '23CSR246', name: 'YUGABHARATHI J' }
      ]
    },
    // Group 88 - Ms.A.Kiruthika
    {
      groupId: 'C10',
      panelNumber: 3,
      title: 'Project C10',
      supervisor: supervisors["Ms.A.Kiruthika"]._id,
      reviewers: getReviewers(3, "Ms.A.Kiruthika"),
      students: [
        { regNo: '23CSR154', name: 'OVIYA P' },
        { regNo: '23CSR150', name: 'NITHISH G' },
        { regNo: '23CSR135', name: 'MONIKA S' }
      ]
    }
  ];

    for (let groupData of studentGroupsData) {
      const studentsWithUserIds = [];
      for (let student of groupData.students) {
        const studentUser = await User.create({
          name: student.name,
          email: `${student.regNo.toLowerCase()}@student.kongu.edu`,
          password: 'student123',
          role: 'student',
          regNo: student.regNo
        });
        studentsWithUserIds.push({ ...student, userId: studentUser._id });
      }

      await StudentGroup.create({
        groupId: groupData.groupId,
        title: groupData.title,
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
