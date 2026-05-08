'use client';

import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { TouristSpot } from '@/lib/cms-client';

type MapProps = {
  spots?: TouristSpot[];
};

export default function Map({ spots = [] }: MapProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!mapContainer.current) return;
    if (mapInstance.current) return;

    mapInstance.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
          },
        },
        layers: [
          {
            id: 'osm-layer',
            type: 'raster',
            source: 'osm',
          },
        ],
      },
      center: [139.6917, 35.6895],
      zoom: 5,
    });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    console.log('Map received spots:', spots);

    if (!mapInstance.current) return;

    // 既存のマーカーをすべて削除
    markers.current.forEach(marker => marker.remove());
    markers.current = [];

    // 新しいマーカーを追加
    spots.forEach(spot => {
      const marker = new maplibregl.Marker({ color: '#3b82f6' })
        .setLngLat([spot.longitude, spot.latitude])
        .setPopup(
          new maplibregl.Popup({ offset: 25 }).setHTML(
            `<div style="padding: 4px;">
              <strong>${spot.name}</strong><br/>
              <small>${spot.category}</small>
            </div>`
          )
        )
        .addTo(mapInstance.current!);

      markers.current.push(marker);
    });

    if (spots.length === 1) {
      const spot = spots[0];
      mapInstance.current.flyTo({
        center: [spot.longitude, spot.latitude],
        zoom: 12,
        duration: 1500,
      });
    } else if (spots.length >= 2) {
      const bounds = new maplibregl.LngLatBounds();
      spots.forEach((spot) => {
        bounds.extend([spot.longitude, spot.latitude]);
      });
      mapInstance.current.fitBounds(bounds, {
        padding: 80,
        maxZoom: 14,
        duration: 1500,
      });
    }
  }, [spots]);

  return <div ref={mapContainer} className="w-full h-full" />;
}
