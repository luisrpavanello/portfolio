// Deliberately maintained outside the Profile.pdf synchronization flow.
// Update these credentials manually when a new education item or certification is earned.
export const education = {
  period: '2009–2014',
  title: 'B.Sc. Industrial Engineering',
  institution: 'Universidade Federal de Santa Catarina',
} as const;

export const certifications = [
  { title: "Micro1's AI Interview", issuer: 'micro1', date: 'Credential earned' },
  { title: 'Core Generative AI Skills', issuer: 'Cisco', date: 'Issued Oct 2026' },
  { title: 'B1 English for Developers — CEFR', issuer: 'freeCodeCamp', date: 'Issued May 2026' },
  { title: 'Agile Adoption Report 2025', issuer: 'Certiprof', date: 'Issued May 2025' },
  { title: 'Workflow Developer Certification', issuer: 'Symphony', date: 'Issued May 2025' },
  { title: 'JavaScript Essentials 2', issuer: 'Cisco', date: 'Issued May 2025' },
  { title: 'Back End Development and APIs', issuer: 'freeCodeCamp', date: 'Issued Jul 2023' },
  { title: 'Front End Development Libraries', issuer: 'freeCodeCamp', date: 'Issued Jul 2023' },
  { title: 'JavaScript Essentials 1', issuer: 'Cisco', date: 'Issued Jul 2023' },
  { title: 'HTML/CSS Module', issuer: 'Microverse', date: 'Issued Jun 2023' },
  { title: 'Python Essentials 2', issuer: 'Cisco', date: 'Issued Sep 2022' },
  { title: 'Lifelong Learning', issuer: 'Certiprof', date: 'Issued Sep 2022' },
  { title: 'Python Essentials 1', issuer: 'Cisco', date: 'Issued Sep 2022' },
  { title: 'DevOps Essentials Professional Certificate® (DEPC)', issuer: 'Certiprof', date: 'Issued Aug 2020 · Expired Sep 2020' },
  { title: 'Google Certified: The Fundamentals of Digital Marketing', issuer: 'Google', date: 'Issued Apr 2022' },
] as const;

// A focused subset protects the one-page layout of the PDF resume.
export const resumeCertifications = [
  certifications[1],
  certifications[2],
  certifications[5],
  certifications[6],
  certifications[7],
  { title: 'Python Essentials 1 & 2', issuer: 'Cisco', date: 'Issued Sep 2022' },
] as const;
