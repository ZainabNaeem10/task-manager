const Card = ({ title, subtitle, children, footer, className = "" }) => {
  return (
    <div
      className={`card bg-white/80 backdrop-blur-sm border border-pink-200/40 
                  rounded-2xl p-6 shadow-[0_8px_30px_rgba(255,105,180,0.08)] 
                  hover:shadow-[0_16px_40px_rgba(255,105,180,0.15)] 
                  transition-all duration-300 hover:-translate-y-1 ${className}`}
    >
      {(title || subtitle) && (
        <div className="mb-4">
          {title && (
            <h3 className="text-xl font-semibold text-pink-700">{title}</h3>
          )}
          {subtitle && (
            <p className="text-sm text-pink-400/80 mt-1">{subtitle}</p>
          )}
        </div>
      )}

      <div className="text-gray-700">{children}</div>

      {footer && (
        <div className="mt-5 pt-4 border-t border-pink-100/50 text-sm text-pink-600">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;