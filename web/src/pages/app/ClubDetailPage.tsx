import { MapPin, Heart, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { clubsService, facilitiesService, favoritesService, reviewsService } from '../../services/resourceService';
import type { Club, Facility, Review, Favorite } from '../../types';
import { RatingDistribution } from '../../components/reviews/RatingDistribution';
import { RatingStars } from '../../components/RatingStars';
import { FacilityCard } from '../../components/FacilityCard';
import { ErrorState } from '../../components/ErrorState';
import { ReportButton } from '../../components/ReportButton';
import { ShareButton } from '../../components/ShareButton';
import { VerifiedBadge } from '../../components/VerifiedBadge';

export function ClubDetailPage() {
  const { id = '' } = useParams();
  const { t } = useLanguage();
  const [club, setClub] = useState<Club | null>(null);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [error, setError] = useState(false);

  function load() {
    setError(false);
    clubsService.get(id).then(setClub).catch(() => setError(true));
    facilitiesService.list({}).then((r) => setFacilities(r.data.filter((f) => f.club === id)));
    reviewsService.listForTarget(id).then(setReviews);
    favoritesService.list().then(setFavorites);
  }

  useEffect(load, [id]);

  if (error) return <ErrorState onRetry={load} />;
  if (!club) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  const favorite = favorites.find((f) => f.targetType === 'Club' && f.targetId === id);

  async function toggleFavorite() {
    if (favorite) {
      await favoritesService.remove(favorite._id);
    } else {
      await favoritesService.add('Club', id);
    }
    favoritesService.list().then(setFavorites);
  }

  return (
    <div className="space-y-6">
      <Link to="/app/search" className="text-sm text-[var(--color-text-secondary)]">
        ← {t('common.back')}
      </Link>

      <div className="overflow-hidden rounded-2xl">
        <img src={club.coverImage} alt={club.name} className="h-56 w-full object-cover sm:h-72" />
      </div>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--color-text)]">{club.name}</h1>
            {club.verified && <VerifiedBadge size="md" />}
          </div>
          <div className="mt-2 flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
            <RatingStars rating={club.rating} size="md" />
            <span>{club.reviewCount} {t('common.reviewsCount')}</span>
            <span>·</span>
            <span>{club.sports.join(', ')}</span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]"><MapPin className="h-4 w-4" aria-hidden="true" /> {club.address}</p>
          <div className="mt-2 flex items-center gap-3">
            <ReportButton targetType="Club" targetId={id} />
            <ShareButton title={club.name} text={`Check out ${club.name} on SportConnect`} />
          </div>
        </div>
        <button onClick={toggleFavorite} className="btn-secondary" aria-pressed={Boolean(favorite)}>
          <>{favorite ? <Heart className="h-4 w-4 fill-current" aria-hidden="true" /> : <Heart className="h-4 w-4" aria-hidden="true" />} {favorite ? t('common.saved') : t('common.save')}</>
        </button>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.about')}</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">{club.description}</p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.amenities')}</h2>
        <div className="flex flex-wrap gap-2">
          {club.amenities.map((a) => (
            <span key={a} className="pill">
              <Check className="h-4 w-4" aria-hidden="true" /> {a}
            </span>
          ))}
        </div>
      </section>

      {club.photos.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.photos')}</h2>
          <div className="grid grid-cols-3 gap-2">
            {club.photos.map((p, i) => (
              <img key={i} src={p} alt="" className="h-28 w-full rounded-xl object-cover" />
            ))}
          </div>
        </section>
      )}

      {facilities.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.facilities')}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map((f) => (
              <FacilityCard key={f._id} facility={f} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.reviews')}</h2>
        <RatingDistribution reviews={reviews} />
        {reviews.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)]">{t('common.noReviewsYet')}</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="card p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--color-text)]">
                    {r.user ? `${r.user.firstName} ${r.user.lastName}` : t('admin.common.deletedUser')}
                  </span>
                  <RatingStars rating={r.rating} />
                </div>
                {r.comment && <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
