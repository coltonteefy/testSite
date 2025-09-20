const Banner = () => {
  return (
    <div className="usa-banner">
      <div className="usa-banner-track">
        {Array.from({ length: 8 }).map((_, index) => (
          <span key={index} className="usa-banner-item">
            <i className="usa-flag-icon" aria-hidden="true" />
            U.S.A. shipments only
          </span>
        ))}
      </div>
    </div>
  );
};

export default Banner;
