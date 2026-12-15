// DEMONSTRATION DATA: replace with real content / API responses.
export const DEMO_NOTE = 'Demonstration content'
export const archServices = [
  { slug: 'planning-design', title: 'Architectural Planning and Design', desc: 'Site-responsive layouts, space planning and concept-to-drawing development.', points: ['Concept and schematic design', 'Working drawings', 'Regulatory-aware planning'] },
  { slug: 'interior-exterior', title: 'Interior and Exterior Designing', desc: 'Cohesive interiors and façades that match how a building is lived in.', points: ['Interior layouts and finishes', 'Façade and elevation design', 'Material and colour planning'] },
  { slug: 'visualization', title: '2D and 3D Visualization', desc: 'See the building before it is built, through plans, renders and walkthrough views.', points: ['2D plans and elevations', '3D renders', 'Design review views'] },
  { slug: 'structural', title: 'Structural Design and Engineering', desc: 'Structural systems designed with the architecture, not after it.', points: ['Structural planning', 'Load and member design', 'Coordination with architecture'] },
  { slug: 'vastu', title: 'Vastu Consultation', desc: 'Vastu guidance that is considered alongside the design brief.', points: ['Plan review', 'Layout recommendations', 'Practical adjustments'] },
  { slug: 'consultancy', title: 'Construction and Engineering Consultancy', desc: 'Advisory support from planning through execution.', points: ['Technical advisory', 'Site coordination support', 'Execution guidance'] },
]
export const careerAreas = ['Full-Time Jobs', 'Internships', 'Graduate Engineer Trainee', 'Training Programs', 'Industry Collaborations', 'Career Guidance']
export const whyChoose = [['Innovation-Driven Approach', 'We look for better ways to solve each brief.'], ['Industry-Oriented Solutions', 'Work shaped by how the industry actually operates.'], ['Professional Expertise', 'Qualified people across design and engineering.'], ['Technology Integration', 'Digital tools used across design, learning and hiring.'], ['Career-Focused Initiatives', 'Programs built around real job outcomes.'], ['Commitment to Excellence', 'Care for detail from first sketch to final delivery.']]
export const projects = [
  { id: 'p1', title: 'Courtyard Residence', category: 'Architectural Projects', desc: 'Sample residential concept organised around a central courtyard.' },
  { id: 'p2', title: 'Warm Minimal Living Room', category: 'Interior Design', desc: 'Sample interior study with a restrained material palette.' },
  { id: 'p3', title: 'Stone and Timber Façade', category: 'Exterior Design', desc: 'Sample façade composition mixing stone, timber and glass.' },
  { id: 'p4', title: 'Revit Fundamentals Batch', category: 'Training Initiatives', desc: 'Sample training batch listing for design software.' },
  { id: 'p5', title: 'Site Visit Workshop', category: 'Professional Activities', desc: 'Sample on-site learning activity for graduates.' },
]
export const projectCategories = ['All', ...new Set(projects.map(p => p.category))]
export const updates = [
  { id: 'u1', category: 'Career', date: '2026-12-01', title: 'Graduate Engineer Trainee applications open (sample)' },
  { id: 'u2', category: 'Internship', date: '2026-11-20', title: 'Architecture internship batch announced (sample)' },
  { id: 'u3', category: 'Architecture', date: '2026-11-12', title: 'New visualization workflow in use (sample)' },
  { id: 'u4', category: 'Training', date: '2026-11-05', title: 'Weekend design software training (sample)' },
  { id: 'u5', category: 'Company', date: '2026-10-28', title: 'Company announcement placeholder (sample)' },
]
export const opportunities = [
  { id: 'o1', title: 'Junior Architect', category: 'Full-time Jobs', location: 'Hyderabad', deadline: '2027-01-15', desc: 'Support design development and drawing production.' },
  { id: 'o2', title: 'Architecture Intern', category: 'Internship Opportunities', location: 'Remote', deadline: '2026-12-30', desc: 'Assist the design team with drawings and 3D models.' },
  { id: 'o3', title: 'Graduate Engineer Trainee: Civil', category: 'Graduate Engineer Trainee', location: 'Hyderabad', deadline: '2027-01-31', desc: 'Structured trainee program in structural and site engineering.' },
  { id: 'o4', title: 'Design Software Training', category: 'Training Programs', location: 'Online', deadline: '2027-02-10', desc: 'Hands-on training in industry design tools.' },
  { id: 'o5', title: 'Industry Collaboration Enquiry', category: 'Industry Collaborations', location: 'Any', deadline: '2027-03-01', desc: 'Partner with us on training and hiring initiatives.' },
  { id: 'o6', title: 'Career Guidance Session', category: 'Career Guidance', location: 'Online', deadline: '2027-01-20', desc: 'One-to-one guidance for students and graduates.' },
]
export const adminMock = {
  stats: [['Architectural enquiries', 12], ['Career applications', 34], ['Open opportunities', 6], ['Published updates', 5]],
  enquiries: [['Asha R.', 'Vastu Consultation', 'Hyderabad'], ['Kiran M.', 'Interior Designing', 'Vijayawada']],
  applications: [['Ravi T.', 'Architecture Intern', 'B.Arch 2026'], ['Sneha P.', 'GET: Civil', 'B.Tech 2026']],
}
