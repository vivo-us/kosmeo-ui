"use client";

import Button from "../../buttons/button/index.js";

interface LoadErrorProps {
  onRetry: () => void;
}

const LoadError = ({ onRetry }: LoadErrorProps) => (
  <div className="k-infinite-scroll-error" role="alert">
    <span className="k-infinite-scroll-error-message">
      Couldn&apos;t load results
    </span>
    <Button size="sm" variant="secondary" onClick={onRetry}>
      Try again
    </Button>
  </div>
);

export default LoadError;
