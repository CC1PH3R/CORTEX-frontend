import PropTypes from 'prop-types';
import type { ReactNode } from 'react';

interface CardBodyProps {
  children: ReactNode;
  noPadding?: boolean;
  className?: string;
}

export default function CardBody({
  children,
  noPadding = false,
  className = ''
}: CardBodyProps) {
  const paddingStyles = noPadding ? '' : 'px-6 py-4';

  return (
    <div className={`${paddingStyles} ${className}`}>
      {children}
    </div>
  );
}

CardBody.propTypes = {
  children: PropTypes.node.isRequired,
  noPadding: PropTypes.bool,
  className: PropTypes.string
};
