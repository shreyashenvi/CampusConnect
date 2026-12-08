import { useEffect, useState } from 'react';
import { Search, Ban, CheckCircle2 } from 'lucide-react';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { listAllUsers, setUserActive } from '../../services/userService';
import { ROLES } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';

export default function ManageUsers() {
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState(null);

  const load = () => listAllUsers().then(setUsers);
  useEffect(() => { load(); }, []);

  if (!users) return <Loader fullPage label="Loading users…" />;

  const visible = users.filter((u) => {
    if (u.role === ROLES.ADMIN) return false;
    if (roleFilter && u.role !== roleFilter) return false;
    const name = u.fullName || u.companyName || '';
    if (search && !`${name} ${u.email}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const toggleActive = async () => {
    await setUserActive(target.id, target.active === false);
    toast.success(target.active === false ? 'Account reactivated.' : 'Account deactivated.');
    setTarget(null);
    load();
  };

  return (
    <div>
      <h1 className="mb-0">Manage Users</h1>
      <p style={{ marginBottom: 20 }}>View and manage every registered student and recruiter account.</p>

      <div className="flex gap-sm" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="input-group" style={{ flex: 1, minWidth: 220 }}>
          <input className="input" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <span className="input-group-btn" style={{ pointerEvents: 'none' }}><Search size={16} /></span>
        </div>
        <select className="select" style={{ width: 200 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value={ROLES.STUDENT}>Students</option>
          <option value={ROLES.RECRUITER}>Recruiters</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Search} title="No users match" message="Try a different search or filter." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                {['Name', 'Role', 'Email', 'Joined', 'Status', ''].map((h) => (
                  <th key={h} className="text-sm text-soft" style={{ textAlign: 'left', padding: '14px 18px', fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600 }}>{u.fullName || u.companyName}</td>
                  <td className="text-sm" style={{ padding: '14px 18px', textTransform: 'capitalize' }}>{u.role}</td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{u.email}</td>
                  <td className="text-sm" style={{ padding: '14px 18px' }}>{formatDate(u.createdAt)}</td>
                  <td style={{ padding: '14px 18px' }}>
                    <span className={`badge ${u.active === false ? 'badge-rejected' : 'badge-verified'}`}>
                      {u.active === false ? 'Deactivated' : 'Active'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setTarget(u)}>
                      {u.active === false ? <><CheckCircle2 size={14} /> Reactivate</> : <><Ban size={14} /> Deactivate</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {target && (
        <ConfirmDialog
          title={target.active === false ? 'Reactivate this account?' : 'Deactivate this account?'}
          message={`${target.fullName || target.companyName} will ${target.active === false ? 'regain' : 'lose'} access to CampusConnect.`}
          confirmLabel={target.active === false ? 'Reactivate' : 'Deactivate'}
          danger={target.active !== false}
          onConfirm={toggleActive}
          onCancel={() => setTarget(null)}
        />
      )}
    </div>
  );
}
