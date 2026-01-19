'use client';

import { useEffect, useRef, useState } from 'react';
import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure, LocationInfo } from '@junea/database';

type LocationsSectionProps = {
  config: WeddingSiteStructure['locations'];
  theme: ThemeConfig;
};

function getFullAddress(location: LocationInfo): string {
  const parts = [location.address, location.city].filter(Boolean);
  return parts.join(', ');
}

function getGoogleMapsSearchUrl(location: LocationInfo): string {
  const query = encodeURIComponent(getFullAddress(location) || location.label);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function LocationsSection({ config, theme }: LocationsSectionProps) {
  const mapLocation = config.ceremony.address ? config.ceremony : config.reception;
  const hasMapLocation = mapLocation.address || mapLocation.city;

  return (
    <section
      id="lieu-&-accès"
      className="w-full px-5 md:px-16 py-16 md:py-28 flex flex-col items-center gap-8 md:gap-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="w-full max-w-[1280px] flex flex-col lg:flex-row items-start lg:items-center gap-8 lg:gap-20">
        {/* Embedded Map */}
        {hasMapLocation && (
          <div className="w-full lg:w-[600px] h-[300px] md:h-[400px] lg:h-[640px] rounded-[16px] md:rounded-[20px] overflow-hidden shrink-0">
            <LeafletMap location={mapLocation} />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 flex flex-col gap-6 md:gap-8">
          <div className="flex flex-col gap-4">
            <span
              className="text-sm md:text-base font-medium uppercase"
              style={{ 
                fontFamily: theme.fonts.tagline,
                color: theme.colors.text,
              }}
            >
              {config.tagline}
            </span>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl leading-[120%]"
              style={{ 
                fontFamily: theme.fonts.heading,
                color: theme.colors.text,
                letterSpacing: '-0.03em',
              }}
            >
              {config.title}
            </h2>
          </div>

          {/* Location Cards */}
          <div className="flex flex-col md:flex-row gap-8 md:gap-16">
            <LocationCard 
              location={config.ceremony} 
              theme={theme}
            />
            <LocationCard 
              location={config.reception} 
              theme={theme}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

type LeafletMapProps = {
  location: LocationInfo;
};

function LeafletMap({ location }: LeafletMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);
  const address = getFullAddress(location) || location.label;

  useEffect(() => {
    if (!mapRef.current || !address) return;

    let map: L.Map | null = null;
    let isMounted = true;

    // Add Leaflet CSS dynamically
    const linkId = 'leaflet-css';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    async function initMap() {
      try {
        // Dynamically import Leaflet
        const L = (await import('leaflet')).default;

        if (!isMounted || !mapRef.current) return;

        // Geocode the address using Nominatim
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
          { headers: { 'User-Agent': 'JuneaWeddingSite/1.0' } }
        );
        const data = await response.json();

        if (!isMounted || !mapRef.current) return;

        if (!data || !data[0]) {
          setError(true);
          return;
        }

        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);

        // Create map
        map = L.map(mapRef.current).setView([lat, lon], 15);

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(map);

        // Create custom red marker icon
        const redIcon = L.icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        });

        // Add marker
        L.marker([lat, lon], { icon: redIcon })
          .addTo(map)
          .bindPopup(location.label || address)
          .openPopup();

        setIsLoaded(true);
      } catch (err) {
        console.error('Map error:', err);
        if (isMounted) setError(true);
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (map) {
        map.remove();
      }
    };
  }, [address, location.label]);

  if (error) {
    return (
      <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-neutral-500">
        <p className="text-center p-8">Carte non disponible</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {!isLoaded && (
        <div className="absolute inset-0 bg-neutral-100 flex items-center justify-center z-10">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
}

type LocationCardProps = {
  location: LocationInfo;
  theme: ThemeConfig;
};

function LocationCard({ location, theme }: LocationCardProps) {
  const hasAddress = location.address || location.city;
  const mapsUrl = getGoogleMapsSearchUrl(location);

  if (!location.label && !hasAddress) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="text-base leading-[150%] tracking-tight"
        style={{ 
          fontFamily: theme.fonts.body,
          color: theme.colors.text,
          letterSpacing: '-0.03em',
        }}
      >
        {location.label && (
          <span className="font-bold uppercase">{location.label}</span>
        )}
        {location.address && (
          <>
            <br />
            <span className="uppercase">{location.address}</span>
          </>
        )}
        {location.city && (
          <>
            <br />
            <span className="uppercase">{location.city}</span>
          </>
        )}
      </div>
      
      {hasAddress && (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit px-6 py-3 text-base uppercase tracking-tight transition-opacity hover:opacity-90"
          style={{ 
            fontFamily: theme.fonts.heading,
            backgroundColor: 'transparent',
            color: theme.colors.text,
            border: `1px solid ${theme.colors.text}`,
          }}
        >
          Voir dans Google Maps
        </a>
      )}
    </div>
  );
}
