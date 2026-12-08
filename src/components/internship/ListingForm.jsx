import { useState } from 'react';
import { X } from 'lucide-react';
import FormField from '../common/FormField';
import { DOMAINS, WORK_MODES, DURATIONS } from '../../data/sampleData';
import { required } from '../../utils/validators';

const BLANK = {
  title: '', companyName: '', domain: DOMAINS[0], description: '', responsibilitiesText: '',
  eligibility: '', qualification: '', location: '', workMode: WORK_MODES[0], stipend: '',
  duration: DURATIONS[0], startDate: '', deadline: '',
};

export default function ListingForm({ initial, onSubmit, submitLabel = 'Submit Listing' }) {
  const [form, setForm] = useState(() => ({
    ...BLANK,
    ...initial,
    responsibilitiesText: (initial?.responsibilities || []).join('\n'),
    startDate: initial?.startDate ? new Date(initial.startDate?.toDate ? initial.startDate.toDate() : initial.startDate).toISOString().slice(0, 10) : '',
    deadline: initial?.deadline ? new Date(initial.deadline?.toDate ? initial.deadline.toDate() : initial.deadline).toISOString().slice(0, 10) : '',
  }));
  const [skills, setSkills] = useState(initial?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const addSkill = () => {
    const v = skillInput.trim();
    if (v && !skills.includes(v)) setSkills([...skills, v]);
    setSkillInput('');
  };

  const validate = () => {
    const next = {};
    if (required(form.title)) next.title = 'Internship title is required.';
    if (required(form.companyName)) next.companyName = 'Company name is required.';
    if (required(form.description)) next.description = 'Description is required.';
    if (required(form.eligibility)) next.eligibility = 'Eligibility is required.';
    if (required(form.location)) next.location = 'Location is required.';
    if (!form.startDate) next.startDate = 'Start date is required.';
    if (!form.deadline) next.deadline = 'Application deadline is required.';
    if (!skills.length) next.skills = 'Add at least one required skill.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        companyName: form.companyName.trim(),
        domain: form.domain,
        description: form.description.trim(),
        responsibilities: form.responsibilitiesText.split('\n').map((r) => r.trim()).filter(Boolean),
        skills,
        eligibility: form.eligibility.trim(),
        qualification: form.qualification.trim(),
        location: form.location.trim(),
        workMode: form.workMode,
        stipend: Number(form.stipend) || 0,
        duration: form.duration,
        startDate: new Date(form.startDate).getTime(),
        deadline: new Date(form.deadline).getTime(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <h3>Basic Details</h3>
        <div className="grid grid-2">
          <FormField label="Internship Title" error={errors.title} required>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Frontend Developer Intern" />
          </FormField>
          <FormField label="Company Name" error={errors.companyName} required>
            <input className="input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
          </FormField>
        </div>
        <FormField label="Domain" required>
          <select className="select" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })}>
            {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </FormField>
        <FormField label="Description" error={errors.description} required>
          <textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </FormField>
        <FormField label="Responsibilities" hint="One responsibility per line">
          <textarea className="textarea" value={form.responsibilitiesText} onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })} />
        </FormField>
      </div>

      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <h3>Skills & Eligibility</h3>
        <FormField label="Required Skills" error={errors.skills} required hint="Press Enter to add a skill">
          <div className="flex gap-sm" style={{ marginBottom: 8 }}>
            <input
              className="input"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
              placeholder="e.g. React"
            />
            <button type="button" className="btn btn-outline" onClick={addSkill}>Add</button>
          </div>
          <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
            {skills.map((s) => (
              <span key={s} className="skill-chip flex gap-sm" style={{ alignItems: 'center' }}>
                {s}
                <button type="button" onClick={() => setSkills(skills.filter((x) => x !== s))} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}><X size={11} /></button>
              </span>
            ))}
          </div>
        </FormField>
        <FormField label="Eligibility" error={errors.eligibility} required hint="Who can apply? e.g. year of study, branch">
          <textarea className="textarea" value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} />
        </FormField>
        <FormField label="Educational Qualification">
          <input className="input" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} placeholder="e.g. B.E./B.Tech (CSE, IT)" />
        </FormField>
      </div>

      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <h3>Logistics</h3>
        <div className="grid grid-2">
          <FormField label="Location" error={errors.location} required>
            <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Bengaluru" />
          </FormField>
          <FormField label="Work Mode" required>
            <select className="select" value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })}>
              {WORK_MODES.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </FormField>
        </div>
        <div className="grid grid-2">
          <FormField label="Stipend (₹/month)" hint="Leave as 0 for unpaid">
            <input type="number" min="0" className="input" value={form.stipend} onChange={(e) => setForm({ ...form, stipend: e.target.value })} />
          </FormField>
          <FormField label="Duration" required>
            <select className="select" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}>
              {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </FormField>
        </div>
        <div className="grid grid-2">
          <FormField label="Start Date" error={errors.startDate} required>
            <input type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </FormField>
          <FormField label="Application Deadline" error={errors.deadline} required>
            <input type="date" className="input" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </FormField>
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
