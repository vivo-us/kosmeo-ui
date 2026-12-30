"use client";

import IconButton from "../../../buttons/iconButton/index.js";
import { faRotate } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";

// A reload often finishes within a frame or two and changes nothing on
// screen, so the icon turns once whatever the request does.
const MIN_SPIN_MS = 1000;

interface RefreshButtonProps {
  onRefetch: () => void;
  isReloading?: boolean;
}

const RefreshButton = ({ onRefetch, isReloading }: RefreshButtonProps) => {
  const [turning, setTurning] = useState(false);

  useEffect(() => {
    if (!turning) return;
    const timer = setTimeout(() => setTurning(false), MIN_SPIN_MS);
    return () => clearTimeout(timer);
  }, [turning]);

  const handleClick = () => {
    setTurning(true);
    onRefetch();
  };

  return (
    <IconButton
      size="sm"
      variant="secondary"
      onClick={handleClick}
      aria-label="Refresh"
      icon={faRotate}
      spin={turning || isReloading}
    />
  );
};

export default RefreshButton;
