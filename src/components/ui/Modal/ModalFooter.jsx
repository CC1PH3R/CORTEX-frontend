import PropTypes from 'prop-types';

export default function ModalFooter({ children, className = '' }) {
  return (
    <div className={`flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 ${className}`}>
      {children}
    </div>
  );
}

ModalFooter.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
