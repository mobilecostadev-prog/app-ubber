import type { RideDTO } from './types';

interface RideCardProps {
  ride: RideDTO;
}

export function RideCard({ ride }: RideCardProps) {
  const mapUrl = `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=600&height=400&center=lonlat:${ride.destLng},${ride.destLat}&zoom=14&apiKey=${import.meta.env.VITE_GEOAPIFY_API_KEY || ''}`;

  return (
    <div className="flex flex-row items-center justify-center bg-white rounded-lg shadow-sm shadow-neutral-300 mb-3 p-3">
      <div className="flex flex-col items-start justify-center p-3">
        <div className="flex flex-row items-center justify-between">
          <img
            src={mapUrl}
            alt="Ride map"
            className="w-[80px] h-[90px] rounded-lg object-cover"
          />
          <div className="flex flex-col mx-5 gap-y-5 flex-1">
            <div className="flex flex-row items-center gap-x-2">
              <span className="w-5 h-5" />
              <span className="text-md font-medium" title={ride.origin}>
                {ride.origin}
              </span>
            </div>
            <div className="flex flex-row items-center gap-x-2">
              <span className="w-5 h-5" />
              <span className="text-md font-medium" title={ride.destination}>
                {ride.destination}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col w-full mt-5 bg-gray-50 rounded-lg p-3 items-start justify-center">
          <div className="flex flex-row items-center w-full justify-between mb-3">
            <span className="text-md font-medium text-gray-500">Date & Time</span>
            <span className="text-md font-bold">{ride.created_at || '—'}</span>
          </div>

          <div className="flex flex-row items-center w-full justify-between mb-3">
            <span className="text-md font-medium text-gray-500">Driver</span>
            <span className="text-md font-bold">
              {ride.driver?.name || '—'}
            </span>
          </div>

          <div className="flex flex-row items-center w-full justify-between mb-3">
            <span className="text-md font-medium text-gray-500">Car Seats</span>
            <span className="text-md font-bold">
              {ride.driver ? '4' : '—'}
            </span>
          </div>

          <div className="flex flex-row items-center w-full justify-between">
            <span className="text-md font-medium text-gray-500">Payment Status</span>
            <span
              className={`text-md capitalize font-bold ${
                ride.payment_status === 'paid' || ride.status === 'COMPLETED'
                  ? 'text-green-500'
                  : 'text-red-500'
              }`}
            >
              {ride.payment_status || ride.status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
