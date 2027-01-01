interface OAuthProps {
  onGoogleSignIn: () => void;
}

export function OAuth({ onGoogleSignIn }: OAuthProps) {
  return (
    <div>
      <div className="flex flex-row justify-center items-center mt-4 gap-x-3">
        <div className="flex-1 h-[1px] bg-gray-200" />
        <span className="text-lg">Or</span>
        <div className="flex-1 h-[1px] bg-gray-200" />
      </div>

      <button
        onClick={onGoogleSignIn}
        className="w-full shadow-none"
      >
        <span className="flex flex-row justify-center items-center">
          <span className="w-5 h-5 mx-2" />
          <span className="text-lg">Log In with Google</span>
        </span>
      </button>
    </div>
  );
}
