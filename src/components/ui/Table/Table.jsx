import PropTypes from 'prop-types';

export default function Table({
  children,
  className = ''
}) {
  return (
    <div className="overflow-x-auto">
      <table className={`min-w-full divide-y divide-gray-200 ${className}`}>
        {children}
      </table>
    </div>
  );
}

Table.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
