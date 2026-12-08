import { useEffect, useState } from 'react';
import { SearchX } from 'lucide-react';
import InternshipCard from '../components/internship/InternshipCard';
import FilterPanel, { DEFAULT_FILTERS } from '../components/internship/FilterPanel';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import { listAllInternships, filterAndSortInternships } from '../services/internshipService';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

export default function InternshipDiscovery() {
  const { user } = useAuth();
  const [all, setAll] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  useEffect(() => {
    listAllInternships().then(setAll);
  }, []);

  if (all === null) return <div className="page container"><Loader fullPage label="Loading internships…" /></div>;

  const visible = all.filter((i) => i.verificationStatus !== 'rejected');
  const results = filterAndSortInternships(visible, filters);
  const studentSkills = user?.role === ROLES.STUDENT ? (user.skills || []) : [];

  return (
    <div className="page container">
      <div style={{ marginBottom: 28 }}>
        <h1 className="mb-0">Explore Internships</h1>
        <p>Search and filter verified internships across every domain.</p>
      </div>

      <FilterPanel filters={filters} onChange={setFilters} resultsCount={results.length} />

      {results.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No internships match your filters"
          message="Try widening your search or clearing a few filters."
        />
      ) : (
        <div className="grid grid-3">
          {results.map((i) => <InternshipCard key={i.id} internship={i} studentSkills={studentSkills} />)}
        </div>
      )}
    </div>
  );
}
