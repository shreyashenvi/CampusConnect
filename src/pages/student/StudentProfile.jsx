import { useState } from 'react';
import { Save, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FormField from '../../components/common/FormField';
import { updateUserProfile } from '../../services/userService';
import { isValidPhone, isValidUrl } from '../../utils/validators';
import { WORK_MODES } from '../../data/sampleData';

export default function StudentProfile() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    fullName: user.fullName || '',
    phone: user.phone || '',
    college: user.college || '',
    department: user.department || '',
    yearOfStudy: user.yearOfStudy || '1st Year',
    graduationYear: user.graduationYear || '',
    preferredLocation: user.preferredLocation || '',
    preferredWorkMode: user.preferredWorkMode || '',
    resumeUrl: user.resumeUrl || '',
    bio: user.bio || '',
  });
  const [skills, setSkills] = useState(user.skills || []);
  const [interests, setInterests] = useState(user.interests || []);
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [reminderPrefs, setReminderPrefs] = useState(user.notificationPrefs || { enabled: true, thresholdDays: 3 });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const addTag = (list, setList, input, setInput) => {
    const value = input.trim();
    if (value && !list.includes(value)) setList([...list, value]);
    setInput('');
  };
  const removeTag = (list, setList, value) => setList(list.filter((v) => v !== value));

  const handleSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isValidPhone(form.phone)) next.phone = 'Enter a valid phone number.';
    if (!isValidUrl(form.resumeUrl)) next.resumeUrl = 'Enter a valid URL (or leave blank).';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const patch = { ...form, skills, interests, notificationPrefs: reminderPrefs };
      await updateUserProfile(user.id, patch);
      refreshUser(patch);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 760 }}>
      <h1 className="mb-0">My Profile</h1>
      <p style={{ marginBottom: 26 }}>Keep this up to date — we use it to recommend relevant internships.</p>

      <form onSubmit={handleSave}>
        <div className="card card-pad" style={{ marginBottom: 20 }}>
          <h3>Basic Information</h3>
          <div className="grid grid-2">
            <FormField label="Full Name" required>
              <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </FormField>
            <FormField label="Email">
              <input className="input" value={user.email} disabled style={{ opacity: 0.7 }} />
            </FormField>
          </div>
          <FormField label="Phone Number" error={errors.phone} required>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </FormField>
        </div>

        <div className="card card-pad" style={{ marginBottom: 20 }}>
          <h3>Academic Details</h3>
          <FormField label="College Name" required>
            <input className="input" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
          </FormField>
          <div className="grid grid-2">
            <FormField label="Department" required>
              <input className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </FormField>
            <FormField label="Year of Study">
              <select className="select" value={form.yearOfStudy} onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}>
                {['1st Year', '2nd Year', '3rd Year', 'Final Year'].map((y) => <option key={y}>{y}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Graduation Year" required>
            <input className="input" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} />
          </FormField>
        </div>

        <div className="card card-pad" style={{ marginBottom: 20 }}>
          <h3>Skills & Interests</h3>
          <FormField label="Skills" hint="Press Enter to add a skill">
            <div className="flex gap-sm" style={{ marginBottom: 8 }}>
              <input
                className="input"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(skills, setSkills, skillInput, setSkillInput); } }}
                placeholder="e.g. React"
              />
              <button type="button" className="btn btn-outline" onClick={() => addTag(skills, setSkills, skillInput, setSkillInput)}>Add</button>
            </div>
            <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
              {skills.map((s) => (
                <span key={s} className="skill-chip flex gap-sm" style={{ alignItems: 'center' }}>
                  {s}
                  <button type="button" onClick={() => removeTag(skills, setSkills, s)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}><X size={11} /></button>
                </span>
              ))}
            </div>
          </FormField>

          <FormField label="Areas of Interest" hint="Press Enter to add an interest">
            <div className="flex gap-sm" style={{ marginBottom: 8 }}>
              <input
                className="input"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(interests, setInterests, interestInput, setInterestInput); } }}
                placeholder="e.g. Data Science"
              />
              <button type="button" className="btn btn-outline" onClick={() => addTag(interests, setInterests, interestInput, setInterestInput)}>Add</button>
            </div>
            <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
              {interests.map((s) => (
                <span key={s} className="skill-chip flex gap-sm" style={{ alignItems: 'center', background: 'var(--color-sage)', color: '#fff' }}>
                  {s}
                  <button type="button" onClick={() => removeTag(interests, setInterests, s)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: '#fff' }}><X size={11} /></button>
                </span>
              ))}
            </div>
          </FormField>
        </div>

        <div className="card card-pad" style={{ marginBottom: 20 }}>
          <h3>Preferences & Resume</h3>
          <div className="grid grid-2">
            <FormField label="Preferred Location">
              <input className="input" value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} />
            </FormField>
            <FormField label="Preferred Work Mode">
              <select className="select" value={form.preferredWorkMode} onChange={(e) => setForm({ ...form, preferredWorkMode: e.target.value })}>
                <option value="">No preference</option>
                {WORK_MODES.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Resume URL" error={errors.resumeUrl} hint="Link to your resume (Google Drive, Dropbox, portfolio, etc.)">
            <input className="input" value={form.resumeUrl} onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })} placeholder="https://" />
          </FormField>
          <FormField label="Short Bio">
            <textarea className="textarea" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </FormField>
        </div>

        <div className="card card-pad" style={{ marginBottom: 20 }}>
          <h3>Deadline Reminder Preferences</h3>
          <label className="checkbox-row" style={{ marginBottom: 14 }}>
            <input
              type="checkbox"
              checked={reminderPrefs.enabled}
              onChange={(e) => setReminderPrefs({ ...reminderPrefs, enabled: e.target.checked })}
            />
            Remind me about upcoming deadlines on saved internships
          </label>
          <FormField label="Remind me when a deadline is within">
            <select
              className="select"
              style={{ width: 200 }}
              value={reminderPrefs.thresholdDays}
              disabled={!reminderPrefs.enabled}
              onChange={(e) => setReminderPrefs({ ...reminderPrefs, thresholdDays: Number(e.target.value) })}
            >
              {[1, 2, 3, 5, 7].map((d) => <option key={d} value={d}>{d} day{d > 1 ? 's' : ''}</option>)}
            </select>
          </FormField>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={16} /> {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
