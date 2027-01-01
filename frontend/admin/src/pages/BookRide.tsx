import { useNavigate } from 'react-router-dom';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';

const mockDriver = {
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
};

export default function BookRide() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen flex-col bg-blue-500">
      <div className="flex flex-row absolute z-10 top-16 items-center justify-start px-5">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white rounded-full items-center justify-center">
          <span className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-medium ml-5">Book Ride</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="text-xl font-medium mb-3">Ride Information</div>

        <div className="flex flex-col w-full items-center justify-center mt-10">
          <img
            src={mockDriver.profile_image_url}
            alt={mockDriver.first_name}
            className="w-28 h-28 rounded-full object-cover"
          />
          <div className="flex flex-row items-center justify-center mt-5 space-x-2">
            <span className="text-lg font-medium">{mockDriver.title}</span>
            <div className="flex flex-row items-center space-x-0.5">
              <span className="w-5 h-5" />
              <span className="text-lg font-medium">{mockDriver.rating}</span>
            </div>
          </div>
        </div>

        <Card className="flex flex-col w-full items-start justify-center py-3 px-5 rounded-3xl bg-blue-700 mt-5 text-white">
          <div className="flex flex-row items-center justify-between w-full border-b border-white/30 py-3">
            <span className="text-lg font-medium">Ride Price</span>
            <span className="text-lg font-medium text-green-400">${mockDriver.price}</span>
          </div>
          <div className="flex flex-row items-center justify-between w-full border-b border-white/30 py-3">
            <span className="text-lg font-medium">Pickup Time</span>
            <span className="text-lg font-medium">{mockDriver.time} min</span>
          </div>
          <div className="flex flex-row items-center justify-between w-full py-3">
            <span className="text-lg font-medium">Car Seats</span>
            <span className="text-lg font-medium">{mockDriver.car_seats}</span>
          </div>
        </Card>

        <div className="flex flex-col w-full items-start justify-center mt-5">
          <div className="flex flex-row items-center justify-start mt-3 border-t border-b border-white/30 w-full py-3">
            <span className="w-6 h-6" />
            <span className="text-lg font-medium ml-2">Current Location</span>
          </div>
          <div className="flex flex-row items-center justify-start border-b border-white/30 w-full py-3">
            <span className="w-6 h-6" />
            <span className="text-lg font-medium ml-2">Destination</span>
          </div>
        </div>

        <div className="my-10">
          <Button
            className="my-10"
            onClick={() => {
              navigate('/passenger/dashboard');
            }}
          >
            Confirm Ride
          </Button>
        </div>
      </div>
    </div>
  );
}
