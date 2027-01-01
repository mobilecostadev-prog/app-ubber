import { useAuth } from '../context/AuthContext';
import { Input } from '../shared/Input';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <div className="flex-1 overflow-y-auto px-5 py-3">
        <div className="text-2xl font-bold my-5">My Profile</div>

        <div className="flex items-center justify-center my-5">
          <img
            src={user?.profile_image_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf378f3d?w=200&h=200&fit=crop'}
            alt={user?.name}
            className="w-[110px] h-[110px] rounded-full border-[3px] border-white shadow-sm shadow-neutral-300 object-cover"
          />
        </div>

        <div className="flex flex-col items-start justify-center bg-white rounded-lg shadow-sm shadow-neutral-300 px-5 py-3">
          <div className="flex flex-col items-start justify-start w-full">
            <Input
              label="First name"
              placeholder={user?.name?.split(' ')[0] || 'Not Found'}
              containerClassName="w-full"
              inputClassName="p-3.5"
              editable={false}
            />
            <Input
              label="Last name"
              placeholder={user?.name?.split(' ').slice(1).join(' ') || 'Not Found'}
              containerClassName="w-full"
              inputClassName="p-3.5"
              editable={false}
            />
            <Input
              label="Email"
              placeholder={user?.email || 'Not Found'}
              containerClassName="w-full"
              inputClassName="p-3.5"
              editable={false}
            />
            <Input
              label="Phone"
              placeholder={user?.phone || 'Not Found'}
              containerClassName="w-full"
              inputClassName="p-3.5"
              editable={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
