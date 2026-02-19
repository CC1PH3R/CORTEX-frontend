import PropTypes from 'prop-types';

export default function TableHeader({
  children,
  className = ''
}) {
  return (
    <thead className={`bg-gray-50 ${className}`}>
      {children}
    </thead>
  );
}

TableHeader.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
