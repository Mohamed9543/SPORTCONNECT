import { Link } from 'react-router-dom';
import { SPORT_ICONS } from '../../theme/sports';

const STATS = [
  { label: 'Clubs & facilities', value: '45+' },
  { label: 'Weekly activities', value: '15+' },
  { label: 'Active players', value: '500+' },
  { label: 'Cities covered', value: '5' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2 text-lg font-bold">
          <span>⚡</span> SportConnect
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary">
            Log in
          </Link>
          <Link to="/register" className="btn-primary">
            Get started
          </Link>
        </div>
      </header>

      <section className="mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center">
        <span className="pill mb-4">Find. Play. Connect.</span>
        <h1 className="text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
          Find your sport.
          <br />
          Find your place.
          <br />
          Find your people.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-[var(--color-text-secondary)]">
          Discover clubs, sports facilities and activities around you — book a court, join a pickup game, or
          find your next running crew.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/register" className="btn-primary px-8 py-3 text-base">
            Explore nearby
          </Link>
          <Link to="/register" className="btn-secondary px-8 py-3 text-base">
            Find an activity
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-2 gap-4 rounded-2xl bg-white p-6 shadow-sm sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-extrabold text-[var(--color-primary)]">{s.value}</p>
              <p className="text-sm text-[var(--color-text-secondary)]">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-bold text-slate-900">Popular sports</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {Object.entries(SPORT_ICONS).map(([name, icon]) => (
            <Link
              key={name}
              to="/register"
              className="card flex flex-col items-center gap-2 px-3 py-5 text-center transition hover:shadow-md"
            >
              <span className="text-3xl">{icon}</span>
              <span className="text-sm font-medium text-slate-700">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="card flex flex-col items-center gap-4 bg-[var(--color-primary)] px-6 py-12 text-center text-white">
          <h2 className="text-3xl font-bold">Ready to play?</h2>
          <p className="max-w-md text-white/90">
            Join SportConnect today and start discovering clubs, activities and events near you.
          </p>
          <Link to="/register" className="rounded-xl bg-white px-8 py-3 font-semibold text-[var(--color-primary)]">
            Create your free account
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--color-border)] py-8 text-center text-sm text-[var(--color-text-secondary)]">
        © {new Date().getFullYear()} SportConnect. Find. Play. Connect.
      </footer>
    </div>
  );
}
