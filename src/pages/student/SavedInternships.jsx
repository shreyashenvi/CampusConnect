import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import InternshipCard from '../../components/internship/InternshipCard';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { listSavedByStudent, unsaveInternship } from '../../services/savedService';
import { listAllInternships } from '../../services/internshipService';

export default function SavedInternships() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState(null);

  const load = async () => {
    const [saved, internships] = await Promise.all([
      listSavedByStudent(user.id),
      listAllInternships(),
    ]);
    const merged = saved
      .map((s) => internships.find((i) => i.id === s.internshipId))
      .filter(Boolean);
    setRows(merged);
  };

  useEffect(() => { load(); }, [user.id]);

  if (!rows) return <Loader fullPage label="Loading saved internships…" />;

  const handleRemove = async (internshipId) => {
    await unsaveInternship(user.id, internshipId);
    toast.info('Removed from saved internships.');
    load();
  };

  return (
    <div>
      <h1 className="mb-0">Saved Internships</h1>
      <p style={{ marginBottom: 26 }}>Internships you&apos;ve bookmarked to apply to later.</p>

      {rows.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Nothing saved yet"
          message="Bookmark internships you're interested in and they'll show up here."
          action={<Link to="/internships" className="btn btn-primary btn-sm">Explore Internships</Link>}
        />
      ) : (
        <div className="grid grid-3">
          {rows.map((i) => (
            <InternshipCard
              key={i.id}
              internship={i}
              studentSkills={user.skills || []}
              footer={(
                <div className="flex gap-sm">
                  <Link to={`/internships/${i.id}`} className="btn btn-primary btn-sm">Apply</Link>
                  <button type="button" className="btn btn-ghost btn-icon" onClick={() => handleRemove(i.id)} aria-label="Remove from saved">
                    <BookmarkCheck size={16} color="var(--color-primary)" />
                  </button>
                </div>
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
