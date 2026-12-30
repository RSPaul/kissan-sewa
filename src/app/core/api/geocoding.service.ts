import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { DEFAULT_MARKETPLACE_CENTER } from '../../shared/map-location';

export interface AddressSuggestion {
  label: string;
  latitude: number;
  longitude: number;
  locality: string | null;
}

interface PhotonFeatureCollection {
  features: Array<{
    geometry: { coordinates: [number, number] };
    properties: {
      name?: string;
      housenumber?: string;
      street?: string;
      postcode?: string;
      suburb?: string;
      village?: string;
      town?: string;
      city?: string;
      county?: string;
      state?: string;
      country?: string;
      osm_value?: string;
    };
  }>;
}

@Injectable({ providedIn: 'root' })
export class GeocodingService {
  private readonly http = inject(HttpClient);

  searchAddresses(query: string): Observable<AddressSuggestion[]> {
    return this.http
      .get<PhotonFeatureCollection>('https://photon.komoot.io/api/', {
        params: {
          q: query,
          limit: 5,
          countrycode: 'IN',
          lat: DEFAULT_MARKETPLACE_CENTER.latitude,
          lon: DEFAULT_MARKETPLACE_CENTER.longitude,
          zoom: 10,
        },
      })
      .pipe(
        map((response) =>
          response.features.flatMap((feature) => {
            const [longitude, latitude] = feature.geometry.coordinates;
            if (
              !Number.isFinite(latitude) ||
              !Number.isFinite(longitude) ||
              latitude < -90 ||
              latitude > 90 ||
              longitude < -180 ||
              longitude > 180
            ) {
              return [];
            }

            const properties = feature.properties;
            const street = [properties.housenumber, properties.street].filter(Boolean).join(' ');
            const parts = [
              street,
              properties.name,
              properties.postcode,
              properties.suburb,
              properties.village ?? properties.town ?? properties.city ?? properties.county,
              properties.state,
              properties.country,
            ]
              .filter((part): part is string => !!part?.trim())
              .map((part) => part.trim());
            const uniqueParts = [...new Set(parts)];
            const namedLocality = ['village', 'town', 'city', 'hamlet', 'suburb', 'locality'].includes(
              properties.osm_value ?? '',
            )
              ? properties.name
              : null;
            const locality =
              properties.village ??
              properties.town ??
              properties.city ??
              properties.suburb ??
              namedLocality ??
              properties.county ??
              null;
            if (!uniqueParts.length) return [];

            return [{
              label: uniqueParts.join(', '),
              latitude: Number(latitude.toFixed(7)),
              longitude: Number(longitude.toFixed(7)),
              locality: locality?.trim() || null,
            }];
          }),
        ),
      );
  }
}
