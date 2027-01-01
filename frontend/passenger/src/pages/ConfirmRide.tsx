import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../shared/Button';
import { DriverCard } from '../shared/DriverCard';
import { useDriverStore } from '../lib/store';

const mockDrivers = [
  {
    id: 1,
    first_name: 'Carlos',
    last_name: 'Silva',
    profile_image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    car_image_url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=200&h=200&fit=crop',
    car_seats: 4,
    rating: 4.9,
    title: 'Carlos Silva',
    price: '24.50',
    time: 5,
  },
  {
    id: 2,
    first_name: 'Ana',
    last_name: 'Souza',
    profile_image_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    car_image_url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=200&h=200&fit=crop',
    car_seats: 4,
    rating: 4.8,
    title: 'Ana Souza',
    price: '22.00',
    time: 8,
  },
  {
    id: 3,
    first_name: 'João',
    last_name: 'Santos',
    profile_image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    car_image_url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=200&h=200&fit=crop',
    car_seats: 4,
    rating: 4.7,
    title: 'João Santos',
    price: '26.00',
    time: 12,
  },
];

export default function ConfirmRide() {
  const navigate = useNavigate();
  const { drivers, selectedDriver, setSelectedDriver, setDrivers } = useDriverStore();

  React.useEffect(() => {
    setDrivers(mockDrivers as any);
  }, [setDrivers]);

  return (
    <div className="flex h-screen flex-col bg-blue-500">
      <div className="flex flex-row absolute z-10 top-16 items-center justify-start px-5">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white rounded-full items-center justify-center">
          <span className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-medium ml-5">Choose a Rider</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="flex flex-col gap-2">
          {drivers.map((item) => (
            <div key={item.id} className="DriverCard-wrapper">
              <DriverCard
                item={item as any}
                selected={selectedDriver === item.id}
                onSelect={() => setSelectedDriver(item.id)}
              />
            </div>
          ))}
        </div>

        <div className="mx-5 mt-10">
          <Button
            disabled={selectedDriver === null}
            className="mt-5"
            onClick={() => navigate('/passenger/book-ride')}
          >
            Select Ride
          </Button>
        </div>
      </div>
    </div>
  );
}
