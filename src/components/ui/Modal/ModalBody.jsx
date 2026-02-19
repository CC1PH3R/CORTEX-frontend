import PropTypes from 'prop-types';

export default function ModalBody({ children, className = '' }) {
  return (
    <div className={`p-6 overflow-y-auto flex-1 ${className}`}>
      {children}
    </div>
  );
}

ModalBody.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
