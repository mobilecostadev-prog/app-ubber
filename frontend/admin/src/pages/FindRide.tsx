import { useNavigate } from 'react-router-dom';
import { ReactNode, useState } from 'react';
import { Button } from '../shared/Button';
import { useLocationStore } from '../lib/store';

interface LocationInputProps {
  label: string;
  icon: ReactNode;
  value: string;
  onChange: (location: { latitude: number; longitude: number; address: string }) => void;
  placeholder?: string;
}

function LocationInput({ label, icon, value, onChange, placeholder }: LocationInputProps) {
  const [text, setText] = useState<string>(value || placeholder || '');

  const handleConfirm = () => {
    onChange({
      latitude: -23.5505,
      longitude: -46.6333,
      address: text || placeholder || 'São Paulo, SP',
    });
  };

  return (
    <div className="my-3">
      <div className="text-lg font-medium mb-3">{label}</div>
      <div className="flex flex-row items-center relative z-50 rounded-xl bg-white shadow-md">
        <span className="ml-4">{icon}</span>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleConfirm()}
          placeholder={placeholder || 'Where do you want to go?'}
          className="rounded-full p-4 font-medium text-[15px] flex-1 text-left bg-transparent outline-none"
        />
      </div>
      <button
        onClick={handleConfirm}
        className="mt-2 text-sm text-blue-600 font-medium"
      >
        Confirm location
      </button>
      <div className="text-xs text-gray-500 mt-1">
        Tap to select a location
      </div>
    </div>
  );
}

export default function FindRide() {
  const navigate = useNavigate();
  const { setUserLocation, setDestinationLocation } = useLocationStore();

  return (
    <div className="flex h-screen flex-col bg-white">
      <div className="flex-1 overflow-y-auto p-5">
        <div className="my-3">
          <div className="text-lg font-medium mb-3">From</div>
          <LocationInput
            label="From"
            icon={<span className="w-5 h-5" />}
            value=""
            onChange={setUserLocation}
            placeholder="Current location"
          />
        </div>

        <div className="my-3">
          <div className="text-lg font-medium mb-3">To</div>
          <LocationInput
            label="To"
            icon={<span className="w-5 h-5" />}
            value=""
            onChange={setDestinationLocation}
            placeholder="Destination"
          />
        </div>

        <Button className="mt-5" onClick={() => navigate('/passenger/confirm-ride')}>
          Find Now
        </Button>
      </div>
    </div>
  );
}
