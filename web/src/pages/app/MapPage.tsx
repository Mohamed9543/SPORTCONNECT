import { Building2, MapPin, Activity as ActivityIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { divIcon } from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '../../contexts/LanguageContext';
import { useLocation } from '../../contexts/LocationContext';
import { clubsService, facilitiesService, activitiesService } from '../../services/resourceService';
import type { Club, Facility, Activity } from '../../types';
import { RatingStars } from '../../components/RatingStars';

type Category = 'all' | 'clubs' | 'facilities' | 'activities';

const CATEGORY_ICONS: Record<string, ReactElement> = {
  club: <Building2 size={26} color="#2563eb" fill="#ffffff" />,
  facility: <MapPin size={26} color="#16a34a" fill="#ffffff" />,
  activity: <ActivityIcon size={26} color="#ea580c" />,
};

function makeIcon(icon: ReactElement) {
  return divIcon({
    html: `<div style="font-size:26px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))">${renderToStaticMarkup(icon)}</div>`,
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 28],
  });
}

function RecenterButton({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
}

export function MapPage() {
  const { t } = useLanguage();
  const { coords } = useLocation();
  const [category, setCategory] = useState<Category>('all');
  const [clubs, setClubs] = useState<Club[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const geo = { lat: coords.lat, lng: coords.lng, distance: 25, limit: 50 };
    clubsService.list(geo).then((r) => setClubs(r.data));
    facilitiesService.list(geo).then((r) => setFacilities(r.data));
    activitiesService.list(geo).then((r) => setActivities(r.data));
  }, [coords]);

  const clubIcon = useMemo(() => makeIcon(CATEGORY_ICONS.club), []);
  const facilityIcon = useMemo(() => makeIcon(CATEGORY_ICONS.facility), []);
  const activityIcon = useMemo(() => makeIcon(CATEGORY_ICONS.activity), []);

  const filters: Array<{ key: Category; label: string }> = [
    { key: 'all', label: t('common.all') },
    { key: 'clubs', label: t('common.clubs') },
    { key: 'facilities', label: t('common.facilities') },
    { key: 'activities', label: t('nav.activities') },
  ];

  return (
    <div>
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setCategory(f.key)}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold ${
              category === f.key ? 'bg-[var(--color-primary)] text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--color-text-secondary)]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="h-[70vh] w-full overflow-hidden rounded-2xl border border-[var(--color-border)]">
        <MapContainer center={[coords.lat, coords.lng]} zoom={13} className="h-full w-full">
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterButton lat={coords.lat} lng={coords.lng} />

          {(category === 'all' || category === 'clubs') &&
            clubs.map((c) => (
              <Marker key={c._id} position={[c.location.coordinates[1], c.location.coordinates[0]]} icon={clubIcon}>
                <Popup>
                  <div className="w-48">
                    <img src={c.coverImage} alt={c.name} className="mb-2 h-20 w-full rounded object-cover" />
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">{c.sports[0]}</p>
                    <RatingStars rating={c.rating} />
                    <Link to={`/app/clubs/${c._id}`} className="mt-2 block text-xs font-semibold text-green-700">
                      {t('common.viewDetails')}
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}

          {(category === 'all' || category === 'facilities') &&
            facilities.map((f) => (
              <Marker
                key={f._id}
                position={[f.location.coordinates[1], f.location.coordinates[0]]}
                icon={facilityIcon}
              >
                <Popup>
                  <div className="w-48">
                    <img src={f.photos[0]} alt={f.name} className="mb-2 h-20 w-full rounded object-cover" />
                    <p className="font-semibold">{f.name}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">{f.sport}</p>
                    <RatingStars rating={f.rating} />
                    <Link to={`/app/facilities/${f._id}`} className="mt-2 block text-xs font-semibold text-green-700">
                      {t('common.viewDetails')}
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}

          {(category === 'all' || category === 'activities') &&
            activities.map((a) => (
              <Marker
                key={a._id}
                position={[a.location.coordinates[1], a.location.coordinates[0]]}
                icon={activityIcon}
              >
                <Popup>
                  <div className="w-48">
                    <p className="font-semibold">{a.title}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {a.date} · {a.startTime}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {a.participants.length} / {a.maxParticipants} players
                    </p>
                    <Link to={`/app/activities/${a._id}`} className="mt-2 block text-xs font-semibold text-green-700">
                      {t('common.viewDetails')}
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
        </MapContainer>
      </div>
    </div>
  );
}
