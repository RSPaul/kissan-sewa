import type { EquipmentListing } from '../../../core/api/marketplace-api.service';
import { filterEquipmentListings } from './hire-equipment';

function listing(
  id: string,
  equipmentName: string,
  village: string,
  latitude: number | null,
  longitude: number | null,
): EquipmentListing {
  return {
    id,
    equipmentType: 'Tractor',
    equipmentName,
    brandModel: '',
    year: null,
    horsepower: null,
    description: null,
    availabilityNote: null,
    village,
    latitude,
    longitude,
    hourlyRate: 900,
    minimumHours: 2,
    withDriver: true,
    selfDrive: false,
    delivery: false,
    pickup: true,
    status: 'verified',
    reviewReason: null,
    updatedAt: '',
    photos: [],
  };
}

describe('filterEquipmentListings', () => {
  const center = { latitude: 30.9, longitude: 76.8 };
  const nearby = listing('nearby', 'Farm tractor', 'Kalo Majra', 30.91, 76.8);
  const farther = listing('farther', 'Rotavator', 'Kalo Majra', 31.2, 76.8);
  const unlocated = listing('unlocated', 'Seed drill', 'Kalo Majra', null, null);

  it('filters by the selected radius, orders nearby first, and expands when the radius grows', () => {
    expect(
      filterEquipmentListings([farther, nearby, unlocated], '', center, 20).map(({ id }) => id),
    ).toEqual(['nearby']);
    expect(
      filterEquipmentListings([farther, nearby, unlocated], '', center, 50).map(({ id }) => id),
    ).toEqual(['nearby', 'farther']);
  });

  it('searches equipment names and listing areas and includes unlocated listings for any distance', () => {
    expect(
      filterEquipmentListings([nearby, farther, unlocated], 'FARM TRACTOR', null, 20).map(
        ({ id }) => id,
      ),
    ).toEqual(['nearby']);
    expect(
      filterEquipmentListings([nearby, farther, unlocated], 'Kalo Majra', center, null).map(
        ({ id }) => id,
      ),
    ).toEqual(['nearby', 'farther', 'unlocated']);
  });
});
