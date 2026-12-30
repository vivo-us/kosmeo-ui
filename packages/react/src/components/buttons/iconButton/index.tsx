"use client";

import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ButtonProps } from "../button/index.js";
import Button from "../button/index.js";
import "./styles.css";

interface IconButtonProps extends ButtonProps {
  /** The FontAwesome icon that will be displayed in the Button */
  icon: IconProp;
  /** Turns the icon, to show that what the button started is still running. */
  spin?: boolean;
}

const IconButton = (props: IconButtonProps) => {
  return (
    <Button {...props}>
      <div className={`k-icon-button-body`}>
        <FontAwesomeIcon icon={props.icon} spin={props.spin} />
        {props.children}
      </div>
    </Button>
  );
};
export default IconButton;
