const PasswordStrengthIndicator = ({
  hasPassword,
  passwordStrength,
  getPasswordStrengthColor,
  getPasswordStrengthText,
}) => {
  if (!hasPassword) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`h-1 flex-1 rounded-full transition ${
              level <= passwordStrength
                ? getPasswordStrengthColor()
                : 'bg-gray-700'
            }`}
          ></div>
        ))}
      </div>
      <p className="text-xs text-gray-400">
        قدرت رمز عبور:{' '}
        <span
          className={
            passwordStrength >= 3 ? 'text-green-400' : 'text-yellow-400'
          }
        >
          {getPasswordStrengthText()}
        </span>
      </p>
    </div>
  );
};

export default PasswordStrengthIndicator;
