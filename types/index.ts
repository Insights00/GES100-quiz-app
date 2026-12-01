export interface Student {
  id: string
  full_name: string
  email: string
  department: string
  has_paid: boolean
  demo_used: boolean
  created_at: string
}

export interface Department {
  id: string
  faculty: string
  name: string
}

export const DEPARTMENTS: { faculty: string; departments: string[] }[] = [
  {
    faculty: 'Agriculture',
    departments: [
      'Agricultural Economics & Extension',
      'Animal Science',
      'Crop & Soil Science',
      'Fisheries & Aquatic Environment',
      'Food Science & Technology',
      'Forestry & Environment',
    ],
  },
  {
    faculty: 'Allied Health Sciences',
    departments: [
      'Human Nutrition & Dietetics',
      'Medical Rehabilitation (Physiotherapy)',
      'Nursing Science',
      'Radiography',
    ],
  },
  {
    faculty: 'Basic Medical Sciences',
    departments: [
      'Anatomy',
      'Biochemistry',
      'Physiology',
    ],
  },
  {
    faculty: 'Clinical Sciences',
    departments: [
      'Medicine & Surgery',
      'Obstetrics & Gynaecology',
      'Paediatrics',
      'Surgery',
    ],
  },
  {
    faculty: 'Communication and Media Studies',
    departments: [
      'Communication Studies',
      'Journalism & Media Studies',
      'Public Relations & Advertising',
    ],
  },
  {
    faculty: 'Computing',
    departments: [
      'Computer Science',
      'Information Technology',
      'Software Engineering',
    ],
  },
  {
    faculty: 'Dentistry',
    departments: [
      'Dental Surgery',
    ],
  },
  {
    faculty: 'Education',
    departments: [
      'Educational Foundations & Management',
      'Human Kinetics & Health Education',
      'Science Education',
      'Social Science Education',
      'Arts & Social Science Education',
    ],
  },
  {
    faculty: 'Engineering',
    departments: [
      'Chemical Engineering',
      'Civil Engineering',
      'Electrical Engineering',
      'Marine Engineering',
      'Mechanical Engineering',
      'Petroleum & Gas Engineering',
    ],
  },
  {
    faculty: 'Humanities',
    departments: [
      'English & Literary Studies',
      'French',
      'History & Diplomatic Studies',
      'Linguistics & Communication Studies',
      'Philosophy',
      'Religious & Cultural Studies',
      'Theatre & Film Studies',
    ],
  },
  {
    faculty: 'Law',
    departments: [
      'Law',
    ],
  },
  {
    faculty: 'Management Sciences',
    departments: [
      'Accounting',
      'Banking & Finance',
      'Business Administration',
      'Hospitality Management & Tourism',
      'Insurance',
      'Management',
      'Marketing',
      'Public Administration',
    ],
  },
  {
    faculty: 'Pharmaceutical Sciences',
    departments: [
      'Clinical Pharmacy & Biopharmacy',
      'Pharmaceutical Chemistry',
      'Pharmaceutical Microbiology',
      'Pharmacognosy & Herbal Medicine',
      'Pharmacy',
      'Pharmacology',
    ],
  },
  {
    faculty: 'School of Science Laboratory Technology',
    departments: [
      'Applied Biology',
      'Applied Chemistry',
      'Applied Geology',
      'Applied Physics',
      'Science Laboratory Technology',
    ],
  },
  {
    faculty: 'Science',
    departments: [
      'Biochemistry',
      'Botany',
      'Chemistry',
      'Geology',
      'Mathematics',
      'Microbiology',
      'Physics',
      'Statistics',
      'Zoology & Environmental Biology',
    ],
  },
  {
    faculty: 'Social Sciences',
    departments: [
      'Criminology & Security Studies',
      'Economics',
      'Geography & Environmental Management',
      'Political & Administrative Studies',
      'Psychology',
      'Sociology',
    ],
  },
]
