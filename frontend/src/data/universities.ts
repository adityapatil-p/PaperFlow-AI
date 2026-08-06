export interface University {
  id: string
  name: string
  shortName: string
  state: string
  type: "university" | "institute-group"
  courses: string[]
  branches: string[]
  semesters: string[]
  years: string[]
}

export interface UniversityOption {
  value: string
  label: string
}

const ENGINEERING_COURSES = ["B.Tech", "B.E.", "M.Tech", "M.E."]
const GENERAL_COURSES = ["B.A.", "B.Sc.", "B.Com.", "B.Tech", "BBA", "M.A.", "M.Sc."]

const ENGINEERING_BRANCHES = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication Engineering",
  "Electronics & Telecommunication Engineering",
  "Electronics Engineering",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Artificial Intelligence & Data Science",
  "Artificial Intelligence & Machine Learning",
]

const GENERAL_BRANCHES = [
  "Computer Science",
  "Electronics",
  "Commerce",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Economics",
  "Political Science",
  "Statistics",
  "Biotechnology",
  "English",
  "Psychology",
]

const ENGINEERING_SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"]
const GENERAL_SEMESTERS = ["1", "2", "3", "4", "5", "6"]

const PAPER_YEARS = ["2025", "2024", "2023", "2022", "2021", "2020", "2019"]

export const UNIVERSITIES: University[] = [
  {
    id: "rtmnu",
    name: "RTM Nagpur University",
    shortName: "RTMNU",
    state: "Maharashtra",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "rtmnu-renamed",
    name: "Rashtrasant Tukadoji Maharaj Nagpur University",
    shortName: "RTMNU",
    state: "Maharashtra",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "pune",
    name: "Savitribai Phule Pune University",
    shortName: "SPPU",
    state: "Maharashtra",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "mumbai",
    name: "University of Mumbai",
    shortName: "MU",
    state: "Maharashtra",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "shivaji",
    name: "Shivaji University",
    shortName: "SU",
    state: "Maharashtra",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "amravati",
    name: "Sant Gadge Baba Amravati University",
    shortName: "SGBAU",
    state: "Maharashtra",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "gondwana",
    name: "Gondwana University",
    shortName: "GU",
    state: "Maharashtra",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "bamu",
    name: "Dr. Babasaheb Ambedkar Marathwada University",
    shortName: "BAMU",
    state: "Maharashtra",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "anna",
    name: "Anna University",
    shortName: "AU",
    state: "Tamil Nadu",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "vtu",
    name: "Visvesvaraya Technological University",
    shortName: "VTU",
    state: "Karnataka",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "jntuh",
    name: "Jawaharlal Nehru Technological University Hyderabad",
    shortName: "JNTUH",
    state: "Telangana",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "jntuk",
    name: "Jawaharlal Nehru Technological University Kakinada",
    shortName: "JNTUK",
    state: "Andhra Pradesh",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "aktu",
    name: "Dr. A.P.J. Abdul Kalam Technical University",
    shortName: "AKTU",
    state: "Uttar Pradesh",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "du",
    name: "University of Delhi",
    shortName: "DU",
    state: "Delhi",
    type: "university",
    courses: GENERAL_COURSES,
    branches: GENERAL_BRANCHES,
    semesters: GENERAL_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "pu",
    name: "Panjab University",
    shortName: "PU",
    state: "Chandigarh",
    type: "university",
    courses: GENERAL_COURSES,
    branches: GENERAL_BRANCHES,
    semesters: GENERAL_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "vit",
    name: "Vellore Institute of Technology",
    shortName: "VIT",
    state: "Tamil Nadu",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "srm",
    name: "SRM Institute of Science and Technology",
    shortName: "SRM",
    state: "Tamil Nadu",
    type: "university",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "iit-group",
    name: "Indian Institutes of Technology",
    shortName: "IITs",
    state: "Multiple States",
    type: "institute-group",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
  {
    id: "nit-group",
    name: "National Institutes of Technology",
    shortName: "NITs",
    state: "Multiple States",
    type: "institute-group",
    courses: ENGINEERING_COURSES,
    branches: ENGINEERING_BRANCHES,
    semesters: ENGINEERING_SEMESTERS,
    years: PAPER_YEARS,
  },
]

export function getUniversityById(id: string): University | undefined {
  return UNIVERSITIES.find((university) => university.id === id)
}

export function getUniversityOptions(): UniversityOption[] {
  return UNIVERSITIES.map((university) => ({
    value: university.id,
    label: university.name,
  }))
}

export function searchUniversities(query: string): University[] {
  const q = query.trim().toLowerCase()
  if (!q) return UNIVERSITIES
  return UNIVERSITIES.filter((university) =>
    [university.id, university.name, university.shortName, university.state].some((field) =>
      field.toLowerCase().includes(q),
    ),
  )
}

export function getCourseOptions(universityId: string): UniversityOption[] {
  return (getUniversityById(universityId)?.courses ?? []).map((course) => ({
    value: course,
    label: course,
  }))
}

export function getBranchOptions(universityId: string): UniversityOption[] {
  return (getUniversityById(universityId)?.branches ?? []).map((branch) => ({
    value: branch,
    label: branch,
  }))
}

export function getSemesterOptions(universityId: string): UniversityOption[] {
  return (getUniversityById(universityId)?.semesters ?? []).map((semester) => ({
    value: semester,
    label: `Semester ${semester}`,
  }))
}

export function getYearOptions(universityId: string): UniversityOption[] {
  return (getUniversityById(universityId)?.years ?? []).map((year) => ({
    value: year,
    label: year,
  }))
}
