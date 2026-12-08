import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="page container text-center" style={{ maxWidth: 440 }}>
      <Compass size={46} color="var(--color-accent)" style={{ margin: '40px auto 16px' }} />
      <h2>Page not found</h2>
      <p>The page you&apos;re looking for doesn&apos;t exist or may have moved.</p>
      <Link to="/" className="btn btn-primary">Back to Home</Link>
    </div>
  );
}
