import type { DriverDTO } from './types';

interface DriverCardProps {
  item: DriverDTO;
  selected: boolean;
  onSelect: () => void;
}

export function DriverCard({ item, selected, onSelect }: DriverCardProps) {
  return (
    <div
      onClick={onSelect}
      className={`${
        selected
          ? 'bg-blue-50 border-blue-200'
          : 'bg-white border-gray-200'
      } flex flex-row items-center justify-between py-5 px-3 rounded-xl cursor-pointer border transition-colors hover:bg-gray-50`}
    >
      <img
        src={item.profile_image_url}
        alt={item.first_name}
        className="w-14 h-14 rounded-full object-cover"
      />
      <div className="flex-1 flex flex-col items-start justify-center mx-3">
        <div className="flex flex-row items-center justify-start mb-1">
          <span className="text-lg font-medium">{item.title || `${item.first_name} ${item.last_name}`}</span>
          <div className="flex flex-row items-center space-x-1 ml-2">
            <span className="w-3.5 h-3.5" />
            <span className="text-sm font-medium">4</span>
          </div>
        </div>
        <div className="flex flex-row items-center justify-start">
          <div className="flex flex-row items-center">
            <span className="w-4 h-4" />
            <span className="text-sm font-medium ml-1">${item.price || '—'}</span>
          </div>
          <span className="text-sm font-medium text-gray-600 mx-1">|</span>
          <span className="text-sm font-medium text-gray-600">
            {item.time ? `${Math.round(item.time)} min` : '—'}
          </span>
          <span className="text-sm font-medium text-gray-600 mx-1">|</span>
          <span className="text-sm font-medium text-gray-600">
            {item.car_seats} seats
          </span>
        </div>
      </div>
      <img
        src={item.car_image_url}
        alt="Car"
        className="h-14 w-14 object-contain"
      />
    </div>
  );
}
