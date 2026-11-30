export interface Apartment {
  id: string;
  title: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  features: string[];
  images: string[];
  coverIndex: number;
  isActive: boolean;
  latitude?: number | null;
  longitude?: number | null;
}
