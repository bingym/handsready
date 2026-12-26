import { Link } from 'react-router-dom';

export const NotFound = () => (
  <div className="mx-auto max-w-lg py-20 text-center">
    <p className="mb-3 font-mono text-sm text-slate-500">404</p>
    <h1>Page not found</h1>
    <p className="mt-3 text-sm text-slate-600">This page no longer exists or the address is incorrect.</p>
    <Link to="/tool" className="mt-6 inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">Browse tools</Link>
  </div>
);
