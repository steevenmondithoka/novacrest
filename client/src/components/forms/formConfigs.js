const base = [
  { name: 'name', label: 'Full Name', type: 'text', required: true },
  { name: 'phone', label: 'Mobile Number', type: 'tel', required: true },
  { name: 'email', label: 'Email Address', type: 'email', required: true },
]
export const enquiryFields = services => [...base, { name: 'service', label: 'Service Required', type: 'select', required: true, options: services.map(s => s.title) },
  { name: 'location', label: 'Project Location', type: 'text', required: true }, { name: 'description', label: 'Project Description', type: 'textarea', required: true },
  { name: 'file', label: 'Attachment (optional, PDF/Word/JPG/PNG, max 5 MB)', type: 'file' }]
export const contactFields = [...base, { name: 'service', label: 'Interested In', type: 'select', required: true, options: ['Architectural Services', 'EdTech Platform', 'Career Hub', 'Other'] },
  { name: 'message', label: 'Message', type: 'textarea', required: true }]
export const applicationFields = (opps) => [
  { name: 'name', label: 'Applicant Name', type: 'text', required: true }, { name: 'email', label: 'Email Address', type: 'email', required: true },
  { name: 'phone', label: 'Mobile Number', type: 'tel', required: true }, { name: 'qualification', label: 'Qualification', type: 'text', required: true },
  { name: 'branch', label: 'Branch / Specialization', type: 'text', required: true }, { name: 'year', label: 'Graduation Year', type: 'text', required: true },
  { name: 'opportunity', label: 'Opportunity Applied For', type: 'select', required: true, options: opps.map(o => o.title) },
  { name: 'resume', label: 'Resume (PDF/Word, max 5 MB)', type: 'file', required: true }, { name: 'info', label: 'Additional Information', type: 'textarea' }]
