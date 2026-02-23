import PropTypes from 'prop-types';

export default function Card({
  children,
  hoverable = false,
  clickable = false,
  onClick,
  className = ''
}) {
  const baseStyles = 'bg-white rounded-lg shadow-md border border-gray-200';
  
  const interactiveStyles = hoverable || clickable
    ? 'transition-shadow hover:shadow-lg'
    : '';
  
  const cursorStyles = clickable || onClick
    ? 'cursor-pointer'
    : '';

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${cursorStyles} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  hoverable: PropTypes.bool,
  clickable: PropTypes.bool,
  onClick: PropTypes.func,
  className: PropTypes.string
};
