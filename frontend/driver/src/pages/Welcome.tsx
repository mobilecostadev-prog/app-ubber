import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../shared/Button';
import { images } from '../shared/constants';

const onboarding = [
  {
    id: 1,
    title: 'The perfect ride is just a tap away!',
    description:
      'Your journey begins with Ubber. Find your ideal ride effortlessly.',
    image: images.onboarding1,
  },
  {
    id: 2,
    title: 'Best car in your hands with Ubber',
    description:
      'Discover the convenience of finding your perfect ride with Ubber',
    image: images.onboarding2,
  },
  {
    id: 3,
    title: 'Your ride, your way. Let’s go!',
    description:
      'Enter your destination, sit back, and let us take care of the rest.',
    image: images.onboarding3,
  },
];

export default function Welcome() {
  const navigate = useNavigate();
  const swiperRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLastSlide = activeIndex === onboarding.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      navigate('/passenger/sign-up');
    } else {
      setActiveIndex((i) => i + 1);
      swiperRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex h-screen flex-col items-center justify-between bg-white">
      <button
        onClick={() => navigate('/passenger/sign-up')}
        className="w-full flex justify-end items-end p-5"
      >
        <span className="text-black text-md font-bold">Skip</span>
      </button>

      <div className="relative w-full h-[300px] overflow-hidden">
        <div
          ref={swiperRef}
          className="flex w-full h-full transition-transform duration-300 ease-in-out"
          style={{
            transform: `translateX(-${activeIndex * 100}%)`,
          }}
        >
          {onboarding.map((item) => (
            <div key={item.id} className="flex w-full h-full items-center justify-center p-5 shrink-0">
              <img
                src={item.image}
                alt={`Onboarding ${item.id}`}
                className="w-full h-[300px] object-contain"
              />
              <div className="flex flex-row items-center justify-center w-full mt-10">
                <h1 className="text-black text-3xl font-bold mx-10 text-center">
                  {item.title}
                </h1>
              </div>
              <p className="text-md font-medium text-center text-gray-600 mx-10 mt-3">
                {item.description}
              </p>
            </div>
          ))}
        </div>
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2">
          {onboarding.map((_, i) => (
            <div
              key={i}
              className={`w-[32px] h-[4px] mx-1 rounded-full transition-colors ${
                i === activeIndex
                  ? 'bg-[#0286FF]'
                  : 'bg-[#E2E8F0]'
              }`}
            />
          ))}
        </div>
      </div>

      <Button
        className="w-11/12 mt-10 mb-5"
        onClick={handleNext}
      >
        {isLastSlide ? 'Get Started' : 'Next'}
      </Button>
    </div>
  );
}
